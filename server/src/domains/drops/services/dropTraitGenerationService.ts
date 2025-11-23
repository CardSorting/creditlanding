/**
 * Drop Trait Generation Service
 * Handles automated trait combination generation with rarity distribution
 */

import { PoolClient } from 'pg';
import logger from '../../../shared/utils/logger';
import { StyleFactory } from '../../../shared/utils/styleFactory';
import { 
  TraitGenerationConfig, 
  TraitCombination, 
  RarityTier, 
  RarityDistribution,
  Trait,
  TraitCategory 
} from '../../../shared/utils/styleFactory/types';
import { getDatabasePool, withTransaction } from '../utils/database';
import { DropAvatarGenerationService } from './dropAvatarGenerationService';
import { DropRarityService } from './dropRarityService';

const DEFAULT_RARITY_DISTRIBUTION: RarityDistribution = {
  common: 0.55,      // 55%
  uncommon: 0.25,    // 25%
  rare: 0.15,        // 15%
  epic: 0.04,        // 4%
  legendary: 0.01,   // 1%
};

export interface GeneratedAvatar {
  tokenNumber: number;
  traits: Array<{ trait_type: string; value: string }>;
  rarity: RarityTier;
  rarityScore?: number;
  avatarImageUrl: string;
}

export class DropTraitGenerationService {
  /**
   * Generate all trait combinations for a drop
   */
  static async generateDropTraits(
    listingId: string,
    config: TraitGenerationConfig
  ): Promise<void> {
    const pool = getDatabasePool();
    
    try {
      // Update status to generating
      await this.updateGenerationStatus(listingId, 'generating', 0);
      
      // Load style factory
      const factory = StyleFactory.create(config.styleId);
      
      // Generate trait combinations
      logger.info(`Generating trait combinations for drop ${listingId}`, { 
        listingId, 
        stockLimit: config.stockLimit 
      });
      
      const combinations = this.generateTraitCombinations(config, factory);
      
      // Update progress
      await this.updateGenerationStatus(listingId, 'generating', 25);
      
      // Generate avatars using Nano Banana Pro
      logger.info(`Generating avatars for drop ${listingId}`, { 
        listingId, 
        count: combinations.length 
      });
      
      const avatars = await DropAvatarGenerationService.generateAvatars(
        listingId,
        combinations,
        config
      );
      
      // Update progress
      await this.updateGenerationStatus(listingId, 'generating', 75);
      
      // Calculate rarity scores
      logger.info(`Calculating rarity scores for drop ${listingId}`);
      const scored = await DropRarityService.calculateRarityScores(avatars);
      
      // Store in database
      await this.storeGeneratedTraits(listingId, scored);
      
      // Update status to completed
      await this.updateGenerationStatus(listingId, 'completed', 100);
      
      logger.info(`Trait generation completed for drop ${listingId}`, {
        listingId,
        totalTokens: scored.length,
      });
      
    } catch (error) {
      logger.error(`Trait generation failed for drop ${listingId}`, { 
        listingId, 
        error: error instanceof Error ? error.message : String(error) 
      });
      
      // Update status to failed
      await this.updateGenerationStatus(listingId, 'failed', 0);
      throw error;
    }
  }
  
  /**
   * Generate trait combinations with rarity distribution
   */
  private static generateTraitCombinations(
    config: TraitGenerationConfig,
    factory: ReturnType<typeof StyleFactory.create>
  ): TraitCombination[] {
    const combinations: TraitCombination[] = [];
    const used = new Set<string>();
    
    // Calculate distribution
    const distribution = this.calculateDistribution(
      config.stockLimit, 
      config.rarityDistribution || DEFAULT_RARITY_DISTRIBUTION
    );
    
    // Generate for each rarity tier
    for (const [rarity, count] of Object.entries(distribution)) {
      for (let i = 0; i < count; i++) {
        const combination = this.generateUniqueCombination(
          config,
          rarity as RarityTier,
          used,
          factory
        );
        combinations.push(combination);
      }
    }
    
    // Shuffle to randomize order
    return this.shuffleArray(combinations);
  }
  
  /**
   * Generate unique trait combination for a rarity tier
   */
  private static generateUniqueCombination(
    config: TraitGenerationConfig,
    targetRarity: RarityTier,
    used: Set<string>,
    factory: ReturnType<typeof StyleFactory.create>
  ): TraitCombination {
    const categories: TraitCategory[] = config.traitCategories || [
      'background',
      'eyes',
      'expression',
      'clothing',
      'accessories',
      'specialEffects',
    ];
    
    let combination: TraitCombination;
    let key: string;
    let attempts = 0;
    const maxAttempts = 1000;
    
    // Ensure uniqueness
    do {
      combination = {};
      
      for (const category of categories) {
        const trait = this.selectTrait(
          factory.getTraitsByCategory(category),
          targetRarity
        );
        if (trait) {
          combination[category] = trait;
        }
      }
      
      key = this.getCombinationKey(combination);
      attempts++;
      
      if (attempts > maxAttempts) {
        logger.warn(`Could not generate unique combination after ${maxAttempts} attempts, using duplicate`);
        break;
      }
    } while (used.has(key) && config.ensureUniqueness !== false);
    
    used.add(key);
    return combination;
  }
  
  /**
   * Select trait from category based on target rarity
   */
  private static selectTrait(
    traits: Trait[],
    targetRarity: RarityTier
  ): Trait | undefined {
    if (traits.length === 0) {
      return undefined;
    }
    
    // Filter traits by rarity tier
    let tierTraits = traits.filter(t => t.rarity === targetRarity);
    
    // If no traits in tier, fall back to lower rarity
    if (tierTraits.length === 0) {
      const fallbackOrder: RarityTier[] = ['uncommon', 'common', 'rare', 'epic', 'legendary'];
      const targetIndex = fallbackOrder.indexOf(targetRarity);
      
      for (let i = targetIndex - 1; i >= 0; i--) {
        const fallbackRarity = fallbackOrder[i];
        tierTraits = traits.filter(t => t.rarity === fallbackRarity);
        if (tierTraits.length > 0) {
          break;
        }
      }
      
      // Ultimate fallback: use all traits
      if (tierTraits.length === 0) {
        tierTraits = traits;
      }
    }
    
    // Weighted random selection within tier
    return this.weightedRandomSelect(tierTraits);
  }
  
  /**
   * Weighted random selection
   */
  private static weightedRandomSelect(traits: Trait[]): Trait {
    if (traits.length === 0) {
      throw new Error('Cannot select from empty trait array');
    }
    
    // Higher weight for traits with lower frequency (rarer)
    const weights = traits.map(t => 1 / (t.frequency || 1));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    
    let random = Math.random() * totalWeight;
    
    for (let i = 0; i < traits.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return traits[i];
      }
    }
    
    return traits[traits.length - 1];
  }
  
  /**
   * Calculate rarity distribution counts
   */
  private static calculateDistribution(
    stockLimit: number,
    percentages: RarityDistribution
  ): Record<RarityTier, number> {
    const distribution: Record<RarityTier, number> = {
      common: Math.floor(stockLimit * percentages.common),
      uncommon: Math.floor(stockLimit * percentages.uncommon),
      rare: Math.floor(stockLimit * percentages.rare),
      epic: Math.floor(stockLimit * percentages.epic),
      legendary: Math.floor(stockLimit * percentages.legendary),
    };
    
    // Adjust for rounding - add remainder to common
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);
    const remainder = stockLimit - total;
    distribution.common += remainder;
    
    return distribution;
  }
  
  /**
   * Get unique key for trait combination
   */
  private static getCombinationKey(combination: TraitCombination): string {
    const parts: string[] = [];
    
    const categories: TraitCategory[] = [
      'background',
      'eyes',
      'expression',
      'clothing',
      'accessories',
      'specialEffects',
    ];
    
    for (const category of categories) {
      const trait = combination[category];
      if (trait) {
        parts.push(`${category}:${trait.id}`);
      }
    }
    
    return parts.join('|');
  }
  
  /**
   * Shuffle array (Fisher-Yates)
   */
  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  /**
   * Store generated traits in database
   */
  private static async storeGeneratedTraits(
    listingId: string,
    avatars: GeneratedAvatar[]
  ): Promise<void> {
    const pool = getDatabasePool();
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Insert all generated avatars
      for (const avatar of avatars) {
        await client.query(
          `
            INSERT INTO drop_generated_avatars (
              listing_id, token_number, traits, rarity, rarity_score, avatar_image_url
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (listing_id, token_number) DO UPDATE SET
              traits = EXCLUDED.traits,
              rarity = EXCLUDED.rarity,
              rarity_score = EXCLUDED.rarity_score,
              avatar_image_url = EXCLUDED.avatar_image_url
          `,
          [
            listingId,
            avatar.tokenNumber,
            JSON.stringify(avatar.traits),
            avatar.rarity,
            avatar.rarityScore || null,
            avatar.avatarImageUrl,
          ]
        );
      }
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  /**
   * Update generation status
   */
  private static async updateGenerationStatus(
    listingId: string,
    status: 'pending' | 'generating' | 'completed' | 'failed',
    progress: number
  ): Promise<void> {
    const pool = getDatabasePool();
    
    await pool.query(
      `
        UPDATE marketplace_listings
        SET 
          drop_generation_status = $1,
          drop_generation_progress = $2,
          updated_at = NOW()
        WHERE id = $3
      `,
      [status, progress, listingId]
    );
  }
}

