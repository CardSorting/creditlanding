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
import { 
  DEFAULT_RARITY_DISTRIBUTION,
  calculateDistributionCounts,
  getCombinationKey,
  weightedRandomSelect,
  shuffleArray,
  getFallbackRarity,
} from '../../../shared/utils/styleFactory';
import { getDatabasePool, withTransaction } from '../utils/database';
import { DropAvatarGenerationService } from './dropAvatarGenerationService';
import { DropRarityService } from './dropRarityService';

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
   * Now with checkpoint/resume capability and incremental storage
   */
  static async generateDropTraits(
    listingId: string,
    config: TraitGenerationConfig
  ): Promise<void> {
    const pool = getDatabasePool();
    const client = await pool.connect();
    
    try {
      // Acquire job lock to prevent concurrent processing
      const lockAcquired = await this.acquireJobLock(listingId, client);
      if (!lockAcquired) {
        throw new Error(`Another generation job is already running for listing ${listingId}`);
      }
      
      try {
        // Check for existing progress and resume if possible
        const existingCount = await this.getGeneratedAvatarCount(listingId, client);
        const startFromIndex = existingCount;
        
        // Update status to generating
        await this.updateGenerationStatus(listingId, 'generating', 0, client);
        
        // Load style factory
        const factory = StyleFactory.create(config.styleId);
        
        // Generate trait combinations (always regenerate for consistency)
        logger.info(`Generating trait combinations for drop ${listingId}`, { 
          listingId, 
          stockLimit: config.stockLimit,
          existingAvatars: existingCount,
          resumeFromIndex: startFromIndex,
        });
        
        const combinations = this.generateTraitCombinations(config, factory);
        
        // If resuming, skip already generated avatars
        const remainingCombinations = combinations.slice(startFromIndex);
        
        if (startFromIndex > 0) {
          logger.info(`Resuming generation from token ${startFromIndex + 1}`, {
            listingId,
            existingCount,
            remaining: remainingCombinations.length,
          });
        }
        
        // Update progress based on existing work
        const initialProgress = startFromIndex > 0 
          ? Math.floor((startFromIndex / combinations.length) * 50) + 25 
          : 25;
        await this.updateGenerationStatus(listingId, 'generating', initialProgress, client);
        
        // Generate avatars with incremental storage
        logger.info(`Generating avatars for drop ${listingId}`, { 
          listingId, 
          totalCount: combinations.length,
          remainingCount: remainingCombinations.length,
          startFromToken: startFromIndex + 1,
        });
        
        // Generate and store incrementally with callback for storage
        const generatedAvatars = await DropAvatarGenerationService.generateAvatars(
          listingId,
          remainingCombinations,
          config,
          startFromIndex + 1, // Start token number offset
          async (avatar: GeneratedAvatar) => {
            // Store avatar incrementally as it's generated
            await this.storeAvatarIncremental(listingId, avatar, client);
          }
        );
        
        // Update progress after generation
        await this.updateGenerationStatus(listingId, 'generating', 75, client);
        
        // Recalculate rarity scores for all avatars (including existing ones)
        logger.info(`Calculating rarity scores for drop ${listingId}`);
        const allAvatars = await this.getAllGeneratedAvatars(listingId);
        const scored = await DropRarityService.calculateRarityScores(allAvatars);
        
        // Update rarity scores in batch
        await this.updateRarityScoresBatch(listingId, scored, client);
        
        // Update status to completed
        await this.updateGenerationStatus(listingId, 'completed', 100, client);
        
        logger.info(`Trait generation completed for drop ${listingId}`, {
          listingId,
          totalTokens: scored.length,
          newlyGenerated: generatedAvatars.length,
        });
        
      } finally {
        // Release job lock
        await this.releaseJobLock(listingId, client);
      }
      
    } catch (error) {
      logger.error(`Trait generation failed for drop ${listingId}`, { 
        listingId, 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      
      // Update status to failed (but keep existing avatars for resume)
      try {
        await this.updateGenerationStatus(listingId, 'failed', 0);
      } catch (updateError) {
        logger.error('Failed to update status after error', { 
          listingId, 
          error: updateError instanceof Error ? updateError.message : String(updateError) 
        });
      }
      
      throw error;
    } finally {
      client.release();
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
    return shuffleArray(combinations);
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
      
      key = getCombinationKey(combination);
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
      const fallbackRarity = getFallbackRarity(targetRarity);
      tierTraits = traits.filter(t => t.rarity === fallbackRarity);
      
      // Ultimate fallback: use all traits
      if (tierTraits.length === 0) {
        tierTraits = traits;
      }
    }
    
    // Weighted random selection within tier
    return weightedRandomSelect(tierTraits);
  }
  
  /**
   * Calculate rarity distribution counts
   * Uses centralized utility function
   */
  private static calculateDistribution(
    stockLimit: number,
    percentages: RarityDistribution
  ): Record<RarityTier, number> {
    return calculateDistributionCounts(stockLimit, percentages);
  }
  
  /**
   * Store a single avatar incrementally (used during generation)
   */
  private static async storeAvatarIncremental(
    listingId: string,
    avatar: GeneratedAvatar,
    client: PoolClient
  ): Promise<void> {
    await client.query(
      `
        INSERT INTO drop_generated_avatars (
          listing_id, token_number, traits, rarity, rarity_score, avatar_image_url
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (listing_id, token_number) DO UPDATE SET
          traits = EXCLUDED.traits,
          rarity = EXCLUDED.rarity,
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
  
  /**
   * Store generated traits in database (batch operation)
   * @deprecated Use incremental storage instead
   */
  private static async storeGeneratedTraits(
    listingId: string,
    avatars: GeneratedAvatar[]
  ): Promise<void> {
    const pool = getDatabasePool();
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Batch insert for better performance
      const batchSize = 50;
      for (let i = 0; i < avatars.length; i += batchSize) {
        const batch = avatars.slice(i, i + batchSize);
        const values = batch.map((_, idx) => {
          const baseIdx = i + idx;
          return `($${baseIdx * 6 + 1}, $${baseIdx * 6 + 2}, $${baseIdx * 6 + 3}, $${baseIdx * 6 + 4}, $${baseIdx * 6 + 5}, $${baseIdx * 6 + 6})`;
        }).join(', ');
        
        const params = batch.flatMap(avatar => [
          listingId,
          avatar.tokenNumber,
          JSON.stringify(avatar.traits),
          avatar.rarity,
          avatar.rarityScore || null,
          avatar.avatarImageUrl,
        ]);
        
        await client.query(
          `
            INSERT INTO drop_generated_avatars (
              listing_id, token_number, traits, rarity, rarity_score, avatar_image_url
            )
            VALUES ${values}
            ON CONFLICT (listing_id, token_number) DO UPDATE SET
              traits = EXCLUDED.traits,
              rarity = EXCLUDED.rarity,
              rarity_score = EXCLUDED.rarity_score,
              avatar_image_url = EXCLUDED.avatar_image_url
          `,
          params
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
   * Update rarity scores in batch
   */
  private static async updateRarityScoresBatch(
    listingId: string,
    scored: GeneratedAvatar[],
    client: PoolClient
  ): Promise<void> {
    // Update rarity scores in batches
    const batchSize = 50;
    for (let i = 0; i < scored.length; i += batchSize) {
      const batch = scored.slice(i, i + batchSize);
      
      for (const avatar of batch) {
        await client.query(
          `
            UPDATE drop_generated_avatars
            SET rarity_score = $1
            WHERE listing_id = $2 AND token_number = $3
          `,
          [avatar.rarityScore || null, listingId, avatar.tokenNumber]
        );
      }
    }
  }
  
  /**
   * Get count of already generated avatars
   */
  private static async getGeneratedAvatarCount(
    listingId: string,
    client: PoolClient
  ): Promise<number> {
    const result = await client.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM drop_generated_avatars
        WHERE listing_id = $1
      `,
      [listingId]
    );
    
    return parseInt(result.rows[0]?.count || '0', 10);
  }
  
  /**
   * Get all generated avatars for a listing
   */
  private static async getAllGeneratedAvatars(
    listingId: string
  ): Promise<GeneratedAvatar[]> {
    const pool = getDatabasePool();
    const result = await pool.query<{
      token_number: number;
      traits: any;
      rarity: RarityTier;
      rarity_score: number | null;
      avatar_image_url: string;
    }>(
      `
        SELECT token_number, traits, rarity, rarity_score, avatar_image_url
        FROM drop_generated_avatars
        WHERE listing_id = $1
        ORDER BY token_number ASC
      `,
      [listingId]
    );
    
    return result.rows.map(row => ({
      tokenNumber: row.token_number,
      traits: Array.isArray(row.traits) ? row.traits : [],
      rarity: row.rarity,
      rarityScore: row.rarity_score ? parseFloat(row.rarity_score.toString()) : undefined,
      avatarImageUrl: row.avatar_image_url,
    }));
  }
  
  /**
   * Acquire job lock to prevent concurrent processing
   */
  private static async acquireJobLock(
    listingId: string,
    client: PoolClient
  ): Promise<boolean> {
    try {
      // Use PostgreSQL advisory lock to prevent concurrent processing
      const result = await client.query<{ lock_acquired: boolean }>(
        `
          SELECT pg_try_advisory_xact_lock(hashtext($1)) as lock_acquired
        `,
        [`trait-gen-${listingId}`]
      );
      
      return result.rows[0]?.lock_acquired === true;
    } catch (error) {
      logger.error('Failed to acquire job lock', {
        listingId,
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }
  
  /**
   * Release job lock (called automatically when transaction ends)
   */
  private static async releaseJobLock(
    listingId: string,
    client: PoolClient
  ): Promise<void> {
    // Advisory locks are automatically released when transaction ends
    // This method is here for clarity and potential future manual unlock logic
  }
  
  /**
   * Update generation status
   */
  private static async updateGenerationStatus(
    listingId: string,
    status: 'pending' | 'generating' | 'completed' | 'failed',
    progress: number,
    client?: PoolClient
  ): Promise<void> {
    if (client) {
      // Use provided client (within transaction)
      await client.query(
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
    } else {
      // Use pool directly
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
}

