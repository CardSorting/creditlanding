/**
 * Drop Trait Generation Service
 * Handles automated trait combination generation with rarity distribution
 */

import { PoolClient } from 'pg';
import { StyleFactory } from '../../../shared/utils/styleFactory';
import {
  logError,
  logWarning,
  logInfo,
  logDebug,
  calculateProgress,
  formatDuration,
  createProgressMessage,
  type ErrorContext,
} from './avatarGenerationHelpers';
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
import {
  ProgressTracker,
  AvatarGenerationDatabaseOperations,
  PROGRESS_STAGES,
  ConfigurationService,
} from './avatarGeneration';

// Re-export GeneratedAvatar type for backwards compatibility
// The canonical type is now in avatarGeneration/types.ts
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
  /**
   * Generate all trait combinations for a drop
   * 
   * Flow:
   * 1. User selects avatar from their avatars → gets avatar's outputImageUrl
   * 2. User selects "make a drop" → baseImageUrl (avatar's outputImageUrl) stored in drop_trait_config.baseImageUrl
   * 3. Automated drop production → traits produced one by one using replicate/google-nano-banana-pro
   * 4. Each trait application uses the result from previous trait as new base image (sequential processing)
   * 
   * The replicate service works exactly like Gemini service but WITHOUT rate limiting (for batch generation)
   */
  static async generateDropTraits(
    listingId: string,
    config: TraitGenerationConfig
  ): Promise<void> {
    const pool = getDatabasePool();
    const client = await pool.connect();
    
      try {
        // Acquire job lock to prevent concurrent processing (centralized)
        const lockAcquired = await AvatarGenerationDatabaseOperations.acquireJobLock(listingId, client);
        if (!lockAcquired) {
          throw new Error(`Another generation job is already running for listing ${listingId}`);
        }
        
        try {
          // Check for existing progress and resume if possible (centralized)
          const existingCount = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);
          const startFromIndex = existingCount;
        
          // Update status to generating (centralized progress tracker)
          await ProgressTracker.updateProgress({
            listingId,
            status: 'generating',
            progress: 0,
            client,
          });
      
      // Load style factory
      const factory = StyleFactory.create(config.styleId);
      
        // Generate trait combinations (always regenerate for consistency)
        logInfo('Generating trait combinations for drop', {
          listingId,
          stockLimit: config.stockLimit,
          existingAvatars: existingCount,
          resumeFromIndex: startFromIndex,
        });
      
      const combinations = this.generateTraitCombinations(config, factory);
      
        // If resuming, skip already generated avatars
        const remainingCombinations = combinations.slice(startFromIndex);
        
        if (startFromIndex > 0) {
          logInfo(`Resuming generation from token ${startFromIndex + 1}`, {
            listingId,
            existingCount,
            remaining: remainingCombinations.length,
          });
        }
        
          // Update progress based on existing work (centralized progress tracker)
          const initialProgress = startFromIndex > 0 
            ? ProgressTracker.calculateStageProgress({
                name: 'avatar-generation',
                startPercent: PROGRESS_STAGES.AVATAR_GENERATION.start,
                endPercent: PROGRESS_STAGES.AVATAR_GENERATION.end,
                current: startFromIndex,
                total: combinations.length,
              })
            : PROGRESS_STAGES.AVATAR_GENERATION.start;
          
          await ProgressTracker.updateProgress({
            listingId,
            status: 'generating',
            progress: initialProgress,
            client,
          });
      
        // Get base image from listing (user-selected avatar's outputImageUrl)
        // This is stored in drop_trait_config.baseImageUrl when creating the drop
        // Fallback to design set image for legacy drops
        const baseImageUrl = await this.getBaseImageFromListing(listingId, client);
        
        // Generate avatars with incremental storage
        logInfo('Generating avatars for drop', {
          listingId,
          totalCount: combinations.length,
          remainingCount: remainingCombinations.length,
          startFromToken: startFromIndex + 1,
          hasBaseImage: !!baseImageUrl,
        });
      
        // Batch storage configuration (using centralized config)
        const batchConfig = ConfigurationService.getBatchConfig();
        const storageBatchSize = batchConfig.storageBatchSize;
        const avatarBuffer: GeneratedAvatar[] = [];
        let totalGenerated = 0;
        let failedCount = 0;
        const failedTokens: number[] = [];
        
        // Progress tracking constants (using centralized constants)
        const startProgressValue = PROGRESS_STAGES.AVATAR_GENERATION.start;
        const progressRangeValue = PROGRESS_STAGES.AVATAR_GENERATION.end - PROGRESS_STAGES.AVATAR_GENERATION.start;
        
        // Generate and store incrementally with batch storage and error handling
        const generatedAvatars = await DropAvatarGenerationService.generateAvatars(
          listingId,
          remainingCombinations,
          config,
          baseImageUrl, // User-selected base image
          startFromIndex + 1, // Start token number offset
          async (avatar: GeneratedAvatar) => {
            // Buffer avatars for batch storage
            avatarBuffer.push(avatar);
            
            // Store in batches for better performance (centralized database operations)
            if (avatarBuffer.length >= storageBatchSize) {
              await AvatarGenerationDatabaseOperations.storeAvatarsBatch(
                listingId,
                [...avatarBuffer],
                client
              );
              
              // Clear buffer after storage to free memory
              avatarBuffer.length = 0;
              
              // Update progress more frequently with batches (centralized progress tracker)
              const batchProgress = ProgressTracker.calculateStageProgress({
                name: 'avatar-generation',
                startPercent: initialProgress,
                endPercent: initialProgress + progressRangeValue,
                current: totalGenerated,
                total: remainingCombinations.length,
              });
              
              await ProgressTracker.updateProgress({
                listingId,
                status: 'generating',
                progress: batchProgress,
                client,
              });
            }
            
            totalGenerated++;
          },
          // Error callback for partial success handling
          (error: Error, tokenNumber: number) => {
            failedCount++;
            failedTokens.push(tokenNumber);
            logWarning('Avatar generation failed, continuing', {
              listingId,
              tokenNumber,
              failedCount,
              error: error.message,
            });
            // Return true to continue processing, false to stop
            return true; // Continue with partial success
          }
        );
        
        // Store remaining avatars in buffer (centralized database operations)
        if (avatarBuffer.length > 0) {
          await AvatarGenerationDatabaseOperations.storeAvatarsBatch(
            listingId,
            avatarBuffer,
            client
          );
          avatarBuffer.length = 0; // Clear buffer
        }
        
        // Log partial success if there were failures
        if (failedCount > 0) {
          logWarning(`Avatar generation completed with ${failedCount} failures`, {
            listingId,
            totalGenerated: generatedAvatars.length,
            failedCount,
            failedTokens,
          });
        }
        
        // Update progress after generation (centralized progress tracker)
        await ProgressTracker.updateProgress({
          listingId,
          status: 'generating',
          progress: PROGRESS_STAGES.RARITY_CALCULATION.start,
          client,
        });
        
        // Recalculate rarity scores for all avatars (including existing ones)
        // This is done after all generation to ensure accurate frequencies
        logInfo('Calculating rarity scores for drop', { listingId });
        const allAvatars = await AvatarGenerationDatabaseOperations.getAllGeneratedAvatars(listingId);
        const scored = await DropRarityService.calculateRarityScores(allAvatars);
        
        // Update rarity scores in batch (centralized database operations)
        await AvatarGenerationDatabaseOperations.updateRarityScores(listingId, scored, client);
        
        // Update status to completed (centralized progress tracker)
        await ProgressTracker.updateProgress({
          listingId,
          status: 'completed',
          progress: 100,
          client,
        });
      
        logInfo('Trait generation completed for drop', {
          listingId,
          totalTokens: scored.length,
          newlyGenerated: generatedAvatars.length,
        });
        
      } finally {
        // Job lock is automatically released when transaction ends (PostgreSQL advisory locks)
        // No explicit release needed
      }
      
    } catch (error) {
      logError('Trait generation failed for drop', error, { listingId });
      
      // Update status to failed (but keep existing avatars for resume) - centralized progress tracker
      try {
        await ProgressTracker.updateProgress({
          listingId,
          status: 'failed',
          progress: 0,
        });
      } catch (updateError) {
        logError('Failed to update status after error', updateError, { listingId });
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
        logWarning(`Could not generate unique combination after ${maxAttempts} attempts, using duplicate`);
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
   * Get base image from listing
   * The base image URL is stored in drop_trait_config.baseImageUrl when creating the drop
   * This is the user-selected avatar's outputImageUrl (from AvatarForgeRequest table)
   * 
   * Flow:
   * 1. User selects avatar from their avatars
   * 2. User selects "make a drop"
   * 3. Base image URL (avatar's outputImageUrl) is stored in drop_trait_config.baseImageUrl
   * 4. This base image is used for all trait applications in the drop
   */
  private static async getBaseImageFromListing(
    listingId: string,
    client?: PoolClient
  ): Promise<string> {
    const query = client || getDatabasePool();
    
    // First, try to get base image from drop_trait_config (user-selected avatar's outputImageUrl)
    const listingResult = await query.query<{
      drop_trait_config: any;
      design_set_id: string;
    }>(
      `
        SELECT drop_trait_config, design_set_id
        FROM marketplace_listings
        WHERE id = $1
      `,
      [listingId]
    );
    
    if (listingResult.rows.length === 0) {
      throw new Error(`Listing ${listingId} not found`);
    }
    
    const listing = listingResult.rows[0];
    
    // Check if baseImageUrl is stored in drop_trait_config (preferred source)
    if (listing.drop_trait_config && listing.drop_trait_config.baseImageUrl) {
      logDebug('Using base image from drop_trait_config', {
        listingId,
        baseImageUrl: listing.drop_trait_config.baseImageUrl.substring(0, 50) + '...',
      });
      return listing.drop_trait_config.baseImageUrl;
    }
    
    // Fallback: Get from design set (legacy support for drops not created from avatars)
    logDebug('Base image not in drop_trait_config, falling back to design set', { listingId });
    
    const designResult = await query.query<{
      image_data_url: string;
    }>(
      `
        SELECT d.image_data_url
        FROM user_designs d
        WHERE d.design_set_id = $1
        AND d.deleted_at IS NULL
        ORDER BY d.created_at ASC
        LIMIT 1
      `,
      [listing.design_set_id]
    );
    
    if (designResult.rows.length === 0) {
      throw new Error(`No base image found for listing ${listingId}. Please ensure baseImageUrl is stored in drop_trait_config when creating the drop.`);
    }
    
    return designResult.rows[0].image_data_url;
  }
}

