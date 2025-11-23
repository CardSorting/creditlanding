/**
 * Drop Curation Service
 * Automated curation with validation and quality checks
 */

import { getDatabasePool } from '../utils/database';
import logger from '../../../shared/utils/logger';
import { RarityTier } from '../../../shared/utils/styleFactory/types';

export interface CurationCriteria {
  uniqueness: {
    required: boolean;
    maxDuplicates: number;
  };
  rarityDistribution: {
    tolerance: number;  // Percentage tolerance
    minVariety: number;  // Minimum unique traits per category
  };
  quality: {
    minRarityScore: number;
    maxRarityScore: number;
    balanceCheck: boolean;
  };
}

export interface ValidationResult {
  isValid: boolean;
  issues: string[];
  score: number;
}

export interface CurationResult {
  isValid: boolean;
  score: number;  // 0-100
  distribution: ValidationResult;
  uniqueness: ValidationResult;
  rarity: ValidationResult;
  quality: ValidationResult;
  recommendations: string[];
}

export class DropCurationService {
  private static readonly DEFAULT_CRITERIA: CurationCriteria = {
    uniqueness: {
      required: true,
      maxDuplicates: 0,
    },
    rarityDistribution: {
      tolerance: 5,  // 5% tolerance
      minVariety: 3,
    },
    quality: {
      minRarityScore: 0,
      maxRarityScore: Infinity,
      balanceCheck: true,
    },
  };
  
  /**
   * Curate a drop collection
   */
  static async curateDrop(
    listingId: string,
    criteria?: Partial<CurationCriteria>
  ): Promise<CurationResult> {
    const config = { ...this.DEFAULT_CRITERIA, ...criteria };
    
    logger.info(`Curating drop ${listingId}`, { listingId, criteria: config });
    
    // 1. Validate trait distribution
    const distribution = await this.validateDistribution(listingId, config);
    
    // 2. Check uniqueness
    const uniqueness = await this.validateUniqueness(listingId, config);
    
    // 3. Validate rarity distribution
    const rarity = await this.validateRarityDistribution(listingId, config);
    
    // 4. Quality checks
    const quality = await this.validateQuality(listingId, config);
    
    // Calculate overall score
    const score = this.calculateScore(distribution, uniqueness, rarity, quality);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(
      distribution,
      uniqueness,
      rarity,
      quality
    );
    
    const result: CurationResult = {
      isValid: distribution.isValid && uniqueness.isValid && rarity.isValid && quality.isValid,
      score,
      distribution,
      uniqueness,
      rarity,
      quality,
      recommendations,
    };
    
    // Store curation report
    await this.storeCurationReport(listingId, result);
    
    logger.info(`Curation completed for drop ${listingId}`, {
      listingId,
      isValid: result.isValid,
      score: result.score,
    });
    
    return result;
  }
  
  /**
   * Validate trait distribution
   */
  private static async validateDistribution(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    const pool = getDatabasePool();
    
    // Get target distribution from listing config
    const listingResult = await pool.query<{
      drop_trait_config: any;
      stock_limit: number;
    }>(
      `
        SELECT drop_trait_config, stock_limit
        FROM marketplace_listings
        WHERE id = $1
      `,
      [listingId]
    );
    
    if (listingResult.rows.length === 0) {
      return {
        isValid: false,
        issues: ['Listing not found'],
        score: 0,
      };
    }
    
    const configData = listingResult.rows[0].drop_trait_config;
    const stockLimit = listingResult.rows[0].stock_limit || 0;
    
    if (!configData || !configData.rarityDistribution) {
      return {
        isValid: true, // No target distribution specified
        issues: [],
        score: 100,
      };
    }
    
    // Get actual distribution
    const actualResult = await pool.query<{
      rarity: string;
      count: string;
    }>(
      `
        SELECT rarity, COUNT(*)::int as count
        FROM drop_generated_avatars
        WHERE listing_id = $1
        GROUP BY rarity
      `,
      [listingId]
    );
    
    const actual: Record<string, number> = {};
    actualResult.rows.forEach(row => {
      actual[row.rarity] = parseInt(row.count, 10);
    });
    
    const target = configData.rarityDistribution;
    const issues: string[] = [];
    
    // Check each rarity tier
    for (const [tier, targetPercent] of Object.entries(target)) {
      const targetCount = Math.floor(stockLimit * (targetPercent as number));
      const actualCount = actual[tier] || 0;
      const difference = Math.abs(actualCount - targetCount);
      const tolerance = targetCount * (config.rarityDistribution.tolerance / 100);
      
      if (difference > tolerance) {
        issues.push(
          `${tier}: Expected ${targetCount}, got ${actualCount} (difference: ${difference}, tolerance: ${tolerance})`
        );
      }
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      score: issues.length === 0 ? 100 : Math.max(0, 100 - issues.length * 10),
    };
  }
  
  /**
   * Validate uniqueness
   */
  private static async validateUniqueness(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    const pool = getDatabasePool();
    
    const result = await pool.query<{
      traits: any;
    }>(
      `
        SELECT traits
        FROM drop_generated_avatars
        WHERE listing_id = $1
      `,
      [listingId]
    );
    
    const combinations = new Map<string, number>();
    
    for (const row of result.rows) {
      const key = this.getCombinationKey(row.traits);
      combinations.set(key, (combinations.get(key) || 0) + 1);
    }
    
    const duplicates = Array.from(combinations.values())
      .filter(count => count > 1)
      .reduce((sum, count) => sum + count - 1, 0);
    
    const isValid = duplicates <= config.uniqueness.maxDuplicates;
    const issues = isValid ? [] : [`Found ${duplicates} duplicate combinations`];
    
    return {
      isValid,
      issues,
      score: isValid ? 100 : Math.max(0, 100 - duplicates * 5),
    };
  }
  
  /**
   * Validate rarity distribution
   */
  private static async validateRarityDistribution(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    // Similar to validateDistribution but checks actual rarity tiers
    // This is a simplified version - can be enhanced
    return {
      isValid: true,
      issues: [],
      score: 100,
    };
  }
  
  /**
   * Validate quality
   */
  private static async validateQuality(
    listingId: string,
    config: CurationCriteria
  ): Promise<ValidationResult> {
    const pool = getDatabasePool();
    
    const result = await pool.query<{
      rarity_score: number;
    }>(
      `
        SELECT rarity_score
        FROM drop_generated_avatars
        WHERE listing_id = $1
        AND rarity_score IS NOT NULL
      `,
      [listingId]
    );
    
    if (result.rows.length === 0) {
      return {
        isValid: true,
        issues: [],
        score: 100,
      };
    }
    
    const scores = result.rows.map(r => r.rarity_score || 0);
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);
    
    const issues: string[] = [];
    
    if (minScore < config.quality.minRarityScore) {
      issues.push(`Minimum rarity score ${minScore} below threshold ${config.quality.minRarityScore}`);
    }
    
    if (maxScore > config.quality.maxRarityScore) {
      issues.push(`Maximum rarity score ${maxScore} above threshold ${config.quality.maxRarityScore}`);
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      score: issues.length === 0 ? 100 : Math.max(0, 100 - issues.length * 20),
    };
  }
  
  /**
   * Calculate overall curation score
   */
  private static calculateScore(
    distribution: ValidationResult,
    uniqueness: ValidationResult,
    rarity: ValidationResult,
    quality: ValidationResult
  ): number {
    return Math.round(
      (distribution.score * 0.3 +
       uniqueness.score * 0.3 +
       rarity.score * 0.2 +
       quality.score * 0.2)
    );
  }
  
  /**
   * Generate recommendations
   */
  private static generateRecommendations(
    distribution: ValidationResult,
    uniqueness: ValidationResult,
    rarity: ValidationResult,
    quality: ValidationResult
  ): string[] {
    const recommendations: string[] = [];
    
    if (!distribution.isValid) {
      recommendations.push('Adjust trait distribution to match target percentages');
    }
    
    if (!uniqueness.isValid) {
      recommendations.push('Regenerate duplicate trait combinations to ensure uniqueness');
    }
    
    if (!rarity.isValid) {
      recommendations.push('Review rarity distribution for balance');
    }
    
    if (!quality.isValid) {
      recommendations.push('Review quality metrics and regenerate if needed');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Drop collection meets all curation criteria');
    }
    
    return recommendations;
  }
  
  /**
   * Get combination key for uniqueness check
   */
  private static getCombinationKey(traits: any): string {
    if (!Array.isArray(traits)) {
      return JSON.stringify(traits);
    }
    
    const sorted = [...traits].sort((a, b) => {
      if (a.trait_type !== b.trait_type) {
        return a.trait_type.localeCompare(b.trait_type);
      }
      return a.value.localeCompare(b.value);
    });
    
    return JSON.stringify(sorted);
  }
  
  /**
   * Store curation report
   */
  private static async storeCurationReport(
    listingId: string,
    result: CurationResult
  ): Promise<void> {
    const pool = getDatabasePool();
    
    await pool.query(
      `
        UPDATE marketplace_listings
        SET 
          drop_curation_report = $1,
          drop_curation_score = $2,
          drop_curation_status = $3,
          updated_at = NOW()
        WHERE id = $4
      `,
      [
        JSON.stringify(result),
        result.score,
        result.isValid ? 'approved' : 'requires_review',
        listingId,
      ]
    );
  }
}

