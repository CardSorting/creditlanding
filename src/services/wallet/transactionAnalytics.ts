/**
 * Transaction Analytics Service
 * 
 * Tracks transaction patterns, provides insights, and monitors transaction health.
 * 
 * Industry Best Practices:
 * - Analytics aggregation
 * - Pattern detection
 * - Performance monitoring
 * - Health metrics
 */

import { walletStore } from './store';
import type { CreditTransaction } from './types';
import type { TransactionOperation } from './transactionService';

// ============================================
// Analytics Types
// ============================================

export interface TransactionAnalytics {
  /** Total number of transactions */
  totalTransactions: number;
  
  /** Transactions by type */
  byType: Record<string, number>;
  
  /** Total volume (sum of all amounts) */
  totalVolume: number;
  
  /** Average transaction amount */
  averageAmount: number;
  
  /** Largest transaction */
  largestTransaction: {
    id: string;
    amount: number;
    type: string;
    timestamp: Date;
  } | null;
  
  /** Smallest transaction */
  smallestTransaction: {
    id: string;
    amount: number;
    type: string;
    timestamp: Date;
  } | null;
  
  /** Transactions in last 24 hours */
  last24Hours: number;
  
  /** Transactions in last 7 days */
  last7Days: number;
  
  /** Transactions in last 30 days */
  last30Days: number;
  
  /** Most common transaction type */
  mostCommonType: string | null;
  
  /** Transaction frequency (transactions per day) */
  frequencyPerDay: number;
}

export interface TransactionPattern {
  /** Pattern type */
  type: 'high_frequency' | 'large_amount' | 'unusual_time' | 'suspicious';
  
  /** Pattern description */
  description: string;
  
  /** Severity level */
  severity: 'low' | 'medium' | 'high';
  
  /** Detected timestamp */
  detectedAt: Date;
  
  /** Related transactions */
  relatedTransactions: string[];
}

// ============================================
// Analytics Service
// ============================================

/**
 * Calculate transaction analytics from wallet state
 */
export function calculateTransactionAnalytics(): TransactionAnalytics {
  const state = walletStore.getState();
  const transactions = state.wallet?.transactions || [];
  
  if (transactions.length === 0) {
    return {
      totalTransactions: 0,
      byType: {},
      totalVolume: 0,
      averageAmount: 0,
      largestTransaction: null,
      smallestTransaction: null,
      last24Hours: 0,
      last7Days: 0,
      last30Days: 0,
      mostCommonType: null,
      frequencyPerDay: 0,
    };
  }

  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Calculate metrics
  const byType: Record<string, number> = {};
  let totalVolume = 0;
  let largestTransaction: { id: string; amount: number; type: string; timestamp: Date } | null = null;
  let smallestTransaction: { id: string; amount: number; type: string; timestamp: Date } | null = null;
  let last24HoursCount = 0;
  let last7DaysCount = 0;
  let last30DaysCount = 0;

  for (const tx of transactions) {
    // Count by type
    byType[tx.type] = (byType[tx.type] || 0) + 1;

    // Sum volume
    totalVolume += Math.abs(tx.amount);

    // Track largest
    if (!largestTransaction || Math.abs(tx.amount) > Math.abs(largestTransaction.amount)) {
      largestTransaction = {
        id: tx.id,
        amount: tx.amount,
        type: tx.type,
        timestamp: new Date(tx.created_at),
      };
    }

    // Track smallest
    if (!smallestTransaction || Math.abs(tx.amount) < Math.abs(smallestTransaction.amount)) {
      smallestTransaction = {
        id: tx.id,
        amount: tx.amount,
        type: tx.type,
        timestamp: new Date(tx.created_at),
      };
    }

    // Count by time period
    const txDate = new Date(tx.created_at);
    if (txDate >= last24Hours) last24HoursCount++;
    if (txDate >= last7Days) last7DaysCount++;
    if (txDate >= last30Days) last30DaysCount++;
  }

  // Find most common type
  const mostCommonType = Object.entries(byType)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || null;

  // Calculate frequency (transactions per day over last 30 days)
  const oldestTransaction = transactions.length > 0
    ? new Date(transactions[transactions.length - 1].created_at)
    : now;
  const daysSinceOldest = Math.max(1, (now.getTime() - oldestTransaction.getTime()) / (1000 * 60 * 60 * 24));
  const frequencyPerDay = transactions.length / daysSinceOldest;

  return {
    totalTransactions: transactions.length,
    byType,
    totalVolume,
    averageAmount: transactions.length > 0 ? totalVolume / transactions.length : 0,
    largestTransaction,
    smallestTransaction,
    last24Hours: last24HoursCount,
    last7Days: last7DaysCount,
    last30Days: last30DaysCount,
    mostCommonType,
    frequencyPerDay,
  };
}

/**
 * Detect transaction patterns
 */
export function detectTransactionPatterns(): TransactionPattern[] {
  const analytics = calculateTransactionAnalytics();
  const state = walletStore.getState();
  const transactions = state.wallet?.transactions || [];
  const patterns: TransactionPattern[] = [];

  // High frequency pattern
  if (analytics.frequencyPerDay > 10) {
    patterns.push({
      type: 'high_frequency',
      description: `High transaction frequency detected: ${analytics.frequencyPerDay.toFixed(2)} transactions per day`,
      severity: analytics.frequencyPerDay > 20 ? 'high' : 'medium',
      detectedAt: new Date(),
      relatedTransactions: transactions.slice(0, 10).map(tx => tx.id),
    });
  }

  // Large amount pattern
  if (analytics.largestTransaction && Math.abs(analytics.largestTransaction.amount) > 1000) {
    patterns.push({
      type: 'large_amount',
      description: `Large transaction detected: ${analytics.largestTransaction.amount} credits`,
      severity: Math.abs(analytics.largestTransaction.amount) > 5000 ? 'high' : 'medium',
      detectedAt: new Date(),
      relatedTransactions: [analytics.largestTransaction.id],
    });
  }

  // Unusual time pattern (transactions outside business hours)
  const recentTransactions = transactions
    .filter(tx => {
      const txDate = new Date(tx.created_at);
      const hoursSince = (Date.now() - txDate.getTime()) / (1000 * 60 * 60);
      return hoursSince < 24;
    })
    .filter(tx => {
      const txDate = new Date(tx.created_at);
      const hour = txDate.getHours();
      return hour < 6 || hour > 22; // Outside 6 AM - 10 PM
    });

  if (recentTransactions.length > 5) {
    patterns.push({
      type: 'unusual_time',
      description: `${recentTransactions.length} transactions detected outside normal business hours`,
      severity: 'low',
      detectedAt: new Date(),
      relatedTransactions: recentTransactions.slice(0, 10).map(tx => tx.id),
    });
  }

  return patterns;
}

/**
 * Get transaction health metrics
 */
export function getTransactionHealth(): {
  score: number; // 0-100
  status: 'healthy' | 'warning' | 'critical';
  issues: string[];
  recommendations: string[];
} {
  const analytics = calculateTransactionAnalytics();
  const patterns = detectTransactionPatterns();
  let score = 100;
  const issues: string[] = [];
  const recommendations: string[] = [];

  // Check for high frequency
  if (analytics.frequencyPerDay > 20) {
    score -= 20;
    issues.push('Very high transaction frequency detected');
    recommendations.push('Review transaction patterns for potential issues');
  } else if (analytics.frequencyPerDay > 10) {
    score -= 10;
    issues.push('High transaction frequency detected');
  }

  // Check for large transactions
  if (analytics.largestTransaction && Math.abs(analytics.largestTransaction.amount) > 5000) {
    score -= 15;
    issues.push('Very large transaction detected');
    recommendations.push('Verify large transactions are legitimate');
  }

  // Check for suspicious patterns
  const suspiciousPatterns = patterns.filter(p => p.severity === 'high');
  if (suspiciousPatterns.length > 0) {
    score -= suspiciousPatterns.length * 10;
    issues.push(`${suspiciousPatterns.length} high-severity patterns detected`);
    recommendations.push('Review detected patterns for security concerns');
  }

  // Determine status
  let status: 'healthy' | 'warning' | 'critical';
  if (score >= 80) {
    status = 'healthy';
  } else if (score >= 60) {
    status = 'warning';
  } else {
    status = 'critical';
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    status,
    issues,
    recommendations,
  };
}

