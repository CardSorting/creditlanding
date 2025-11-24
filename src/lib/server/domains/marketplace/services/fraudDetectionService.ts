/**
 * Fraud Detection Service
 * 
 * ML-based and rule-based fraud detection for marketplace transactions.
 * Analyzes purchase patterns, user behavior, and transaction signals.
 */

import logger from '../../../shared/utils/logger';
import type { PurchaseTransactionResult } from './transactionCoordinator';

/**
 * Fraud signals collected for analysis
 */
export interface FraudSignals {
  // User behavior
  userAccountAge: number; // days
  purchaseHistory: {
    totalPurchases: number;
    totalSpent: number;
    averagePurchaseAmount: number;
    lastPurchaseDaysAgo: number;
  };
  loginPattern: {
    recentLogins: number;
    loginFrequency: number;
    lastLoginDaysAgo: number;
  };
  
  // Transaction patterns
  transactionAmount: number;
  transactionTime: Date;
  deviceFingerprint?: string;
  ipAddress?: string;
  
  // Listing patterns
  listingAge: number; // days
  sellerReputation: {
    totalSales: number;
    averageRating: number;
    accountAge: number;
  };
  
  // Risk indicators
  velocityChecks: {
    purchasesLastHour: number;
    purchasesLastDay: number;
    purchasesLastWeek: number;
  };
}

/**
 * Fraud score result
 */
export interface FraudScore {
  score: number; // 0-100, higher = more risky
  risk: 'low' | 'medium' | 'high' | 'critical';
  reasons: string[];
  recommendations: string[];
}

/**
 * Fraud Detection Service
 */
export class FraudDetectionService {
  // Rule-based thresholds
  private static readonly THRESHOLDS = {
    HIGH_RISK_SCORE: 70,
    MEDIUM_RISK_SCORE: 40,
    CRITICAL_RISK_SCORE: 90,
    
    // Velocity checks
    MAX_PURCHASES_PER_HOUR: 10,
    MAX_PURCHASES_PER_DAY: 50,
    MAX_PURCHASES_PER_WEEK: 200,
    
    // Account age
    MIN_ACCOUNT_AGE_DAYS: 1,
    
    // Amount checks
    MAX_SINGLE_PURCHASE: 10000,
    SUSPICIOUS_AMOUNT_THRESHOLD: 5000,
  };

  /**
   * Analyze purchase for fraud
   */
  static async analyzePurchase(
    purchase: PurchaseTransactionResult,
    buyerId: string,
    signals: Partial<FraudSignals>
  ): Promise<FraudScore> {
    const startTime = Date.now();
    
    try {
      // Collect all signals
      const fullSignals = await this.collectSignals(buyerId, purchase, signals);
      
      // Run rule-based checks
      const ruleChecks = this.runRuleChecks(fullSignals);
      
      // Calculate ML-based score (simplified for now)
      const mlScore = this.calculateMLScore(fullSignals);
      
      // Combine scores
      const finalScore = Math.max(ruleChecks.score, mlScore);
      
      // Determine risk level
      const risk = this.determineRiskLevel(finalScore);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(finalScore, ruleChecks.reasons);
      
      const duration = Date.now() - startTime;
      
      logger.info('Fraud analysis completed', {
        buyerId,
        score: finalScore,
        risk,
        duration,
      });
      
      return {
        score: finalScore,
        risk,
        reasons: ruleChecks.reasons,
        recommendations,
      };
    } catch (error) {
      logger.error('Fraud detection failed', {
        buyerId,
        error: error instanceof Error ? error.message : String(error),
      });
      
      // Fail open - allow transaction if fraud detection fails
      return {
        score: 0,
        risk: 'low',
        reasons: ['Fraud detection unavailable'],
        recommendations: ['Manual review recommended'],
      };
    }
  }

  /**
   * Collect fraud signals from database
   */
  private static async collectSignals(
    buyerId: string,
    purchase: PurchaseTransactionResult,
    providedSignals: Partial<FraudSignals>
  ): Promise<FraudSignals> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      // Fallback to provided signals if database unavailable
      return this.getDefaultSignals(purchase, providedSignals);
    }

    const client = await pool.connect();
    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      // Get user account age
      const userResult = await client.query(
        `SELECT created_at FROM users WHERE id = $1`,
        [buyerId]
      );
      const userCreatedAt = userResult.rows[0]?.created_at 
        ? new Date(userResult.rows[0].created_at)
        : new Date();
      const userAccountAge = Math.floor((now.getTime() - userCreatedAt.getTime()) / (1000 * 60 * 60 * 24));

      // Get purchase history
      const purchaseHistoryResult = await client.query(
        `SELECT 
          COUNT(*) as total_purchases,
          COALESCE(SUM(credits_spent), 0) as total_spent,
          COALESCE(AVG(credits_spent), 0) as avg_amount,
          MAX(created_at) as last_purchase
        FROM design_set_purchases
        WHERE buyer_id = $1`,
        [buyerId]
      );
      const ph = purchaseHistoryResult.rows[0];
      const lastPurchaseDate = ph?.last_purchase ? new Date(ph.last_purchase) : null;
      const lastPurchaseDaysAgo = lastPurchaseDate
        ? Math.floor((now.getTime() - lastPurchaseDate.getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      // Get velocity checks
      const velocityResult = await client.query(
        `SELECT 
          COUNT(*) FILTER (WHERE created_at >= $2) as purchases_last_hour,
          COUNT(*) FILTER (WHERE created_at >= $3) as purchases_last_day,
          COUNT(*) FILTER (WHERE created_at >= $4) as purchases_last_week
        FROM design_set_purchases
        WHERE buyer_id = $1`,
        [buyerId, oneHourAgo, oneDayAgo, oneWeekAgo]
      );
      const v = velocityResult.rows[0];

      // Get listing age
      const listingResult = await client.query(
        `SELECT created_at FROM marketplace_listings WHERE id = $1`,
        [purchase.purchase.listing_id]
      );
      const listingCreatedAt = listingResult.rows[0]?.created_at
        ? new Date(listingResult.rows[0].created_at)
        : new Date();
      const listingAge = Math.floor((now.getTime() - listingCreatedAt.getTime()) / (1000 * 60 * 60 * 24));

      // Get seller reputation
      const sellerId = purchase.sellerWallet.user_id;
      const sellerResult = await client.query(
        `SELECT 
          COUNT(*) as total_sales,
          COALESCE(SUM(credits_spent), 0) as total_revenue
        FROM design_set_purchases
        WHERE seller_id = $1`,
        [sellerId]
      );
      const sellerUserResult = await client.query(
        `SELECT created_at FROM users WHERE id = $1`,
        [sellerId]
      );
      const sellerCreatedAt = sellerUserResult.rows[0]?.created_at
        ? new Date(sellerUserResult.rows[0].created_at)
        : new Date();
      const sellerAccountAge = Math.floor((now.getTime() - sellerCreatedAt.getTime()) / (1000 * 60 * 60 * 24));

      return {
        userAccountAge: providedSignals.userAccountAge ?? userAccountAge,
        purchaseHistory: providedSignals.purchaseHistory || {
          totalPurchases: parseInt(ph?.total_purchases || '0', 10),
          totalSpent: parseInt(ph?.total_spent || '0', 10),
          averagePurchaseAmount: parseFloat(ph?.avg_amount || '0'),
          lastPurchaseDaysAgo,
        },
        loginPattern: providedSignals.loginPattern || {
          recentLogins: 1,
          loginFrequency: 1,
          lastLoginDaysAgo: 0,
        },
        transactionAmount: purchase.purchase.credits_spent,
        transactionTime: now,
        deviceFingerprint: providedSignals.deviceFingerprint,
        ipAddress: providedSignals.ipAddress,
        listingAge: providedSignals.listingAge ?? listingAge,
        sellerReputation: providedSignals.sellerReputation || {
          totalSales: parseInt(sellerResult.rows[0]?.total_sales || '0', 10),
          averageRating: 0, // Not tracked yet
          accountAge: sellerAccountAge,
        },
        velocityChecks: providedSignals.velocityChecks || {
          purchasesLastHour: parseInt(v?.purchases_last_hour || '0', 10),
          purchasesLastDay: parseInt(v?.purchases_last_day || '0', 10),
          purchasesLastWeek: parseInt(v?.purchases_last_week || '0', 10),
        },
      };
    } catch (error) {
      logger.error('Failed to collect fraud signals', {
        buyerId,
        error: error instanceof Error ? error.message : String(error),
      });
      return this.getDefaultSignals(purchase, providedSignals);
    } finally {
      client.release();
    }
  }

  /**
   * Get default signals as fallback
   */
  private static getDefaultSignals(
    purchase: PurchaseTransactionResult,
    providedSignals: Partial<FraudSignals>
  ): FraudSignals {
    return {
      userAccountAge: providedSignals.userAccountAge || 30,
      purchaseHistory: providedSignals.purchaseHistory || {
        totalPurchases: 0,
        totalSpent: 0,
        averagePurchaseAmount: 0,
        lastPurchaseDaysAgo: 999,
      },
      loginPattern: providedSignals.loginPattern || {
        recentLogins: 1,
        loginFrequency: 1,
        lastLoginDaysAgo: 0,
      },
      transactionAmount: purchase.purchase.credits_spent,
      transactionTime: new Date(),
      deviceFingerprint: providedSignals.deviceFingerprint,
      ipAddress: providedSignals.ipAddress,
      listingAge: providedSignals.listingAge || 1,
      sellerReputation: providedSignals.sellerReputation || {
        totalSales: 0,
        averageRating: 0,
        accountAge: 30,
      },
      velocityChecks: providedSignals.velocityChecks || {
        purchasesLastHour: 0,
        purchasesLastDay: 0,
        purchasesLastWeek: 0,
      },
    };
  }

  /**
   * Run rule-based fraud checks
   */
  private static runRuleChecks(signals: FraudSignals): {
    score: number;
    reasons: string[];
  } {
    let score = 0;
    const reasons: string[] = [];

    // Velocity checks
    if (signals.velocityChecks.purchasesLastHour > this.THRESHOLDS.MAX_PURCHASES_PER_HOUR) {
      score += 30;
      reasons.push(`High purchase velocity: ${signals.velocityChecks.purchasesLastHour} purchases in last hour`);
    }

    if (signals.velocityChecks.purchasesLastDay > this.THRESHOLDS.MAX_PURCHASES_PER_DAY) {
      score += 20;
      reasons.push(`High daily purchase volume: ${signals.velocityChecks.purchasesLastDay} purchases today`);
    }

    // Account age check
    if (signals.userAccountAge < this.THRESHOLDS.MIN_ACCOUNT_AGE_DAYS) {
      score += 25;
      reasons.push(`New account: ${signals.userAccountAge} days old`);
    }

    // Amount checks
    if (signals.transactionAmount > this.THRESHOLDS.MAX_SINGLE_PURCHASE) {
      score += 40;
      reasons.push(`Unusually large purchase: ${signals.transactionAmount} credits`);
    } else if (signals.transactionAmount > this.THRESHOLDS.SUSPICIOUS_AMOUNT_THRESHOLD) {
      score += 15;
      reasons.push(`Large purchase amount: ${signals.transactionAmount} credits`);
    }

    // Purchase history check
    if (signals.purchaseHistory.totalPurchases === 0 && signals.transactionAmount > 1000) {
      score += 20;
      reasons.push('First purchase with large amount');
    }

    // Time-based checks (suspicious hours)
    const hour = signals.transactionTime.getHours();
    if (hour >= 2 && hour <= 5) {
      score += 10;
      reasons.push('Transaction during suspicious hours (2-5 AM)');
    }

    return { score: Math.min(100, score), reasons };
  }

  /**
   * Calculate ML-based fraud score
   * Simplified version - can be enhanced with actual ML model
   */
  private static calculateMLScore(signals: FraudSignals): number {
    let score = 0;

    // Account age factor
    if (signals.userAccountAge < 7) {
      score += 20;
    } else if (signals.userAccountAge < 30) {
      score += 10;
    }

    // Purchase history factor
    if (signals.purchaseHistory.totalPurchases === 0) {
      score += 15;
    } else if (signals.purchaseHistory.averagePurchaseAmount > 0) {
      const deviation = Math.abs(
        signals.transactionAmount - signals.purchaseHistory.averagePurchaseAmount
      ) / signals.purchaseHistory.averagePurchaseAmount;
      
      if (deviation > 2) {
        score += 20; // Purchase amount significantly different from average
      }
    }

    // Seller reputation factor
    if (signals.sellerReputation.totalSales === 0) {
      score += 10;
    }

    return Math.min(100, score);
  }

  /**
   * Determine risk level from score
   */
  private static determineRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= this.THRESHOLDS.CRITICAL_RISK_SCORE) {
      return 'critical';
    } else if (score >= this.THRESHOLDS.HIGH_RISK_SCORE) {
      return 'high';
    } else if (score >= this.THRESHOLDS.MEDIUM_RISK_SCORE) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Generate recommendations based on score
   */
  private static generateRecommendations(
    score: number,
    reasons: string[]
  ): string[] {
    const recommendations: string[] = [];

    if (score >= this.THRESHOLDS.CRITICAL_RISK_SCORE) {
      recommendations.push('BLOCK: Transaction blocked due to critical fraud risk');
      recommendations.push('REVIEW: Manual review required');
    } else if (score >= this.THRESHOLDS.HIGH_RISK_SCORE) {
      recommendations.push('REVIEW: Manual review recommended');
      recommendations.push('VERIFY: Additional identity verification required');
    } else if (score >= this.THRESHOLDS.MEDIUM_RISK_SCORE) {
      recommendations.push('MONITOR: Transaction allowed but monitor closely');
      recommendations.push('VERIFY: Consider additional verification');
    } else {
      recommendations.push('ALLOW: Low risk transaction');
    }

    return recommendations;
  }

  /**
   * Check if transaction should be blocked
   */
  static shouldBlockTransaction(score: FraudScore): boolean {
    return score.risk === 'critical' || score.score >= this.THRESHOLDS.CRITICAL_RISK_SCORE;
  }
}

