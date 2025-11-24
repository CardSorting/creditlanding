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
  RarityService,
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
      
        // Get existing combination keys from database to prevent collisions
        const existingCombinationKeys = await AvatarGenerationDatabaseOperations.getExistingCombinationKeys(listingId, client);
        
        logInfo('Generating trait combinations for drop', {
          listingId,
          stockLimit: config.stockLimit,
          existingAvatars: existingCount,
          existingCombinations: existingCombinationKeys.size,
          resumeFromIndex: startFromIndex,
        });
      
      // Generate trait combinations with collision prevention
      // Pass existing keys to avoid duplicates (especially important when resuming)
      const combinations = await this.generateTraitCombinations(
        config, 
        factory, 
        existingCombinationKeys
      );
      
      // VALIDATION: Ensure we have at least some combinations
      if (combinations.length === 0) {
        throw new Error(
          `Failed to generate any trait combinations for listing ${listingId}. ` +
          `This may indicate insufficient trait variety or configuration issues.`
        );
      }
      
      // Validate we generated the expected number of combinations
      if (combinations.length !== config.stockLimit) {
        logWarning('Generated combination count does not match stock limit', {
          listingId,
          expected: config.stockLimit,
          actual: combinations.length,
          difference: combinations.length - config.stockLimit,
        });
        
        // If we're missing combinations, try to generate more (up to stockLimit)
        // But limit retries to prevent infinite loops
        if (combinations.length < config.stockLimit) {
          const additionalNeeded = config.stockLimit - combinations.length;
          const maxAdditionalAttempts = Math.min(additionalNeeded * 2, 100); // Safety limit
          let additionalGenerated = 0;
          
          logInfo(`Generating ${additionalNeeded} additional combinations to reach stock limit`, {
            listingId,
            existingCount: combinations.length,
            needed: additionalNeeded,
            maxAttempts: maxAdditionalAttempts,
          });
          
          // Generate additional unique combinations
          const usedKeys = new Set(existingCombinationKeys);
          for (const combo of combinations) {
            usedKeys.add(getCombinationKey(combo));
          }
          
          // Distribute remaining slots across rarity tiers proportionally
          const remainingDistribution = this.calculateRemainingDistribution(
            additionalNeeded,
            config.rarityDistribution || DEFAULT_RARITY_DISTRIBUTION,
            combinations
          );
          
          // Generate additional combinations with safety limit
          for (const [rarity, count] of Object.entries(remainingDistribution)) {
            if (additionalGenerated >= maxAdditionalAttempts) {
              logWarning('Reached maximum additional combination attempts, stopping', {
                listingId,
                generated: additionalGenerated,
                maxAttempts: maxAdditionalAttempts,
              });
              break;
            }
            
            for (let i = 0; i < count && additionalGenerated < maxAdditionalAttempts; i++) {
              try {
                const additionalCombo = await this.generateUniqueCombination(
                  config,
                  rarity as RarityTier,
                  usedKeys,
                  factory
                );
                combinations.push(additionalCombo);
                usedKeys.add(getCombinationKey(additionalCombo));
                additionalGenerated++;
              } catch (error) {
                logWarning('Failed to generate additional combination', {
                  listingId,
                  rarity,
                  attempt: i + 1,
                  error: error instanceof Error ? error.message : String(error),
                });
                // Continue with fewer combinations if we can't generate more
                // This prevents infinite loops
              }
            }
          }
          
          if (combinations.length < config.stockLimit) {
            logWarning('Could not generate enough combinations to meet stock limit', {
              listingId,
              expected: config.stockLimit,
              actual: combinations.length,
              shortfall: config.stockLimit - combinations.length,
            });
          }
        }
        
        // Trim to stockLimit if we somehow generated too many
        if (combinations.length > config.stockLimit) {
          logWarning('Generated more combinations than stock limit, trimming', {
            listingId,
            generated: combinations.length,
            stockLimit: config.stockLimit,
          });
          combinations.splice(config.stockLimit);
        }
        
        // Final validation: ensure we still have at least some combinations
        if (combinations.length === 0) {
          throw new Error(
            `All trait combinations were invalid for listing ${listingId}. ` +
            `Cannot proceed with generation.`
          );
        }
      }
      
        // VALIDATION: Ensure we have combinations to process
        if (combinations.length === 0) {
          throw new Error(
            `No trait combinations generated for listing ${listingId}. ` +
            `Cannot proceed with avatar generation.`
          );
        }
        
        // If resuming, skip already generated avatars
        // IMPORTANT: Check if we've already completed generation
        if (startFromIndex >= combinations.length) {
          logInfo('All avatars already generated, verifying completion', {
            listingId,
            existingCount: startFromIndex,
            totalNeeded: combinations.length,
            stockLimit: config.stockLimit,
          });
          
          // Verify completion and update status
          const finalCount = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);
          
          // Check if we've actually completed (accounting for potential mismatches)
          const actualProgress = Math.min(100, Math.floor((finalCount / config.stockLimit) * 100));
          
          if (finalCount >= config.stockLimit || actualProgress >= 100) {
            await ProgressTracker.updateProgress({
              listingId,
              status: 'completed',
              progress: 100,
              client,
            });
            logInfo('Generation already complete', { 
              listingId, 
              totalTokens: finalCount,
              expected: config.stockLimit,
            });
            return; // GUARANTEED EXIT: Early return when already complete
          } else {
            // Mismatch: we have more in DB than expected, but not at stock limit
            logWarning('Resume index exceeds combinations but not at stock limit', {
              listingId,
              existingCount: startFromIndex,
              dbCount: finalCount,
              stockLimit: config.stockLimit,
              combinationsLength: combinations.length,
            });
            // Continue with generation - might need to generate more
          }
        }
        
        // Calculate remaining combinations to generate
        // Use min to prevent negative slice (safety check)
        const remainingStartIndex = Math.min(startFromIndex, combinations.length);
        const remainingCombinations = combinations.slice(remainingStartIndex);
        
        // VALIDATION: Ensure we have remaining combinations to process
        if (remainingCombinations.length === 0) {
          logInfo('No remaining combinations to generate', {
            listingId,
            existingCount,
            totalCombinations: combinations.length,
            startFromIndex,
          });
          
          // Verify and mark as complete
          const finalCount = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);
          const actualProgress = Math.min(100, Math.floor((finalCount / config.stockLimit) * 100));
          
          await ProgressTracker.updateProgress({
            listingId,
            status: finalCount >= config.stockLimit ? 'completed' : 'completed',
            progress: actualProgress >= 100 ? 100 : actualProgress,
            client,
          });
          
          logInfo('No work remaining, marking as complete', { 
            listingId, 
            totalTokens: finalCount,
            progress: actualProgress,
          });
          return; // GUARANTEED EXIT: Early return when no work remaining
        }
        
        if (startFromIndex > 0 && remainingCombinations.length > 0) {
          logInfo(`Resuming generation from token ${startFromIndex + 1}`, {
            listingId,
            existingCount,
            remaining: remainingCombinations.length,
            totalCombinations: combinations.length,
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
        
        // Verify all avatars were generated successfully
        const finalCount = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId, client);
        
        if (finalCount < config.stockLimit) {
          logWarning('Generated fewer avatars than stock limit', {
            listingId,
            expected: config.stockLimit,
            actual: finalCount,
            failed: failedCount,
          });
          
          // If we're very close (within 5%), still mark as completed
          // Otherwise mark as partial completion
          const completionPercentage = (finalCount / config.stockLimit) * 100;
          if (completionPercentage >= 95) {
            logInfo('Generation completed with minor shortfall (<5%)', {
              listingId,
              completionPercentage: completionPercentage.toFixed(2),
            });
          } else {
            logWarning('Generation completed with significant shortfall', {
              listingId,
              completionPercentage: completionPercentage.toFixed(2),
              missing: config.stockLimit - finalCount,
            });
          }
        }
        
        // VALIDATION: Verify we have avatars before calculating rarity
        // GUARANTEED VALIDATION: Ensure we have generated at least some avatars
        if (finalCount === 0) {
          throw new Error(
            `No avatars were generated for listing ${listingId}. ` +
            `Generation failed completely. This may indicate API failures or configuration issues.`
          );
        }
        
        // Recalculate rarity scores for all avatars (including existing ones)
        // This is done after all generation to ensure accurate frequencies
        logInfo('Calculating rarity scores for drop', { listingId, avatarCount: finalCount });
        const allAvatars = await AvatarGenerationDatabaseOperations.getAllGeneratedAvatars(listingId);
        
        if (allAvatars.length === 0) {
          throw new Error(
            `Failed to retrieve generated avatars for listing ${listingId}. ` +
            `Database may be in inconsistent state.`
          );
        }
        
        const scored = await DropRarityService.calculateRarityScores(allAvatars);
        
        if (scored.length === 0) {
          logWarning('No avatars returned from rarity calculation', {
            listingId,
            inputCount: allAvatars.length,
          });
          // Continue anyway - rarity scores are optional for completion
        }
        
        // Update rarity scores in batch (centralized database operations)
        if (scored.length > 0) {
          await AvatarGenerationDatabaseOperations.updateRarityScores(listingId, scored, client);
        }
        
        // Calculate actual completion percentage
        // GUARANTEED RESOLUTION: Progress always resolves to a valid value between 0-100
        const actualProgress = Math.min(100, Math.max(0, Math.floor((finalCount / config.stockLimit) * 100)));
        const isFullyComplete = finalCount >= config.stockLimit;
        
        // Update status to completed (centralized progress tracker)
        // Always mark as completed if we have any avatars (partial completion is acceptable)
        await ProgressTracker.updateProgress({
          listingId,
          status: 'completed', // Always mark as completed (even if partial)
          progress: isFullyComplete ? 100 : actualProgress,
          client,
        });
      
        logInfo('Trait generation completed for drop', {
          listingId,
          totalTokens: scored.length || finalCount,
          expectedTokens: config.stockLimit,
          newlyGenerated: generatedAvatars.length,
          completionPercentage: actualProgress,
          failedCount,
          isFullyComplete,
          shortfall: isFullyComplete ? 0 : config.stockLimit - finalCount,
        });
        
        // GUARANTEED RESOLUTION: Function always resolves here (no infinite loops, no deadlocks)
        
      } finally {
        // Job lock is automatically released when transaction ends (PostgreSQL advisory locks)
        // No explicit release needed
      }
      
    } catch (error) {
      logError('Trait generation failed for drop', error, { listingId });
      
      // Get current progress before marking as failed
      let currentProgress = 0;
      try {
        const existingCount = await AvatarGenerationDatabaseOperations.getGeneratedAvatarCount(listingId);
        currentProgress = existingCount > 0 
          ? Math.floor((existingCount / config.stockLimit) * 100)
          : 0;
      } catch (countError) {
        logError('Failed to get progress count on error', countError, { listingId });
      }
      
      // Update status to failed (but keep existing avatars for resume) - centralized progress tracker
      // Preserve progress instead of resetting to 0 so resume can work properly
      try {
        await ProgressTracker.updateProgress({
          listingId,
          status: 'failed',
          progress: currentProgress, // Preserve progress for resume
          client,
        });
      } catch (updateError) {
        logError('Failed to update status after error', updateError, { listingId });
      }
      
      // Re-throw to let caller handle it
      throw error;
    } finally {
      // Ensure client is always released
      if (client) {
        client.release();
        logDebug('Released database client', { listingId });
      }
    }
  }
  
  /**
   * Generate trait combinations with rarity distribution
   * Now includes collision prevention against existing combinations in database
   * 
   * @param existingKeys - Set of existing combination keys from database (prevents collisions when resuming)
   */
  private static async generateTraitCombinations(
    config: TraitGenerationConfig,
    factory: ReturnType<typeof StyleFactory.create>,
    existingKeys: Set<string> = new Set()
  ): Promise<TraitCombination[]> {
    const combinations: TraitCombination[] = [];
    // Merge existing keys with in-memory used set to prevent all collisions
    const used = new Set<string>(existingKeys);
    
    // Calculate distribution
    const distribution = this.calculateDistribution(
      config.stockLimit, 
      config.rarityDistribution || DEFAULT_RARITY_DISTRIBUTION
    );
    
    logDebug('Generating trait combinations with collision prevention', {
      stockLimit: config.stockLimit,
      existingCombinations: existingKeys.size,
      distribution,
      ensureUniqueness: config.ensureUniqueness !== false,
    });
    
    // Generate for each rarity tier
    let collisionCount = 0;
    for (const [rarity, count] of Object.entries(distribution)) {
      for (let i = 0; i < count; i++) {
        try {
          const combination = await this.generateUniqueCombination(
            config,
            rarity as RarityTier,
            used,
            factory
          );
          
          const key = getCombinationKey(combination);
          
          // Verify uniqueness (generateUniqueCombination should have already added to used)
          // This is a safety check in case there was a race condition
          if (used.has(key)) {
            // Key should already be in used set from generateUniqueCombination
            // If we somehow got here with a duplicate, log and continue
            collisionCount++;
            logWarning('Generated combination key already in used set (should not happen)', {
              rarity,
              index: i + 1,
              key,
            });
          }
          
          combinations.push(combination);
          
        } catch (error) {
          // Handle uniqueness failure
          if (config.ensureUniqueness === true) {
            // Re-throw if uniqueness is critical
            logError('Failed to generate unique combination (uniqueness required)', error, {
              listingId: config.styleId, // Use styleId as identifier
              rarity,
              attempt: i + 1,
              totalAttempts: count,
            });
            throw error;
          } else {
            // Log warning but continue if uniqueness is not critical
            collisionCount++;
            logWarning('Failed to generate unique combination, skipping', {
              rarity,
              index: i + 1,
              error: error instanceof Error ? error.message : String(error),
            });
            // Continue to next iteration - we'll end up with fewer combinations
          }
        }
      }
    }
    
    if (collisionCount > 0) {
      logWarning('Encountered collisions during trait generation', {
        collisionCount,
        totalCombinations: combinations.length,
      });
    }
    
    logDebug('Generated trait combinations', {
      totalCombinations: combinations.length,
      uniqueKeys: used.size,
      collisions: collisionCount,
    });
    
    // Shuffle to randomize order
    return shuffleArray(combinations);
  }
  
  /**
   * Generate unique trait combination for a rarity tier
   * Improved collision detection with better retry logic
   * 
   * @param used - Set of already used combination keys (includes existing DB combinations)
   * @returns Promise resolving to a unique TraitCombination
   * @throws Error if uniqueness is required and cannot be achieved
   */
  private static async generateUniqueCombination(
    config: TraitGenerationConfig,
    targetRarity: RarityTier,
    used: Set<string>,
    factory: ReturnType<typeof StyleFactory.create>
  ): Promise<TraitCombination> {
    const categories: TraitCategory[] = config.traitCategories || [
      'background',
      'eyes',
      'expression',
      'clothing',
      'accessories',
      'specialEffects',
    ];
    
    let combination: TraitCombination | null = null;
    let key: string = '';
    let attempts = 0;
    const maxAttempts = config.ensureUniqueness !== false ? 2000 : 100; // More attempts if uniqueness is required
    let consecutiveCollisions = 0;
    const maxConsecutiveCollisions = 100; // Log warning if too many collisions
    
    // Ensure uniqueness with improved collision detection
    // GUARANTEED TO TERMINATE: Loop has maxAttempts limit and always breaks on success or max attempts
    while (attempts < maxAttempts) {
      combination = {};
      
      // Generate combination by selecting traits for each category
      for (const category of categories) {
        const trait = this.selectTrait(
          factory.getTraitsByCategory(category),
          targetRarity
        );
        if (trait) {
          combination[category] = trait;
        }
      }
      
      // Validate we have at least one trait
      if (Object.keys(combination).length === 0) {
        attempts++;
        logWarning('Generated empty combination, retrying', {
          targetRarity,
          attempts,
        });
        continue; // Retry if no traits selected
      }
      
      key = getCombinationKey(combination);
      attempts++;
      
      // Check for collision BEFORE adding to used set
      const hasCollision = used.has(key);
      
      if (hasCollision && config.ensureUniqueness !== false) {
        consecutiveCollisions++;
        
        // Log warning if too many consecutive collisions (might indicate insufficient trait variety)
        if (consecutiveCollisions === maxConsecutiveCollisions) {
          logWarning(`Encountered ${maxConsecutiveCollisions} consecutive collisions`, {
            targetRarity,
            attempts,
            usedCount: used.size,
            suggestion: 'Consider increasing trait variety or adjusting rarity distribution',
          });
        }
        
        // If we've tried many times, we might be running out of unique combinations
        if (attempts >= maxAttempts) {
          logWarning(`Could not generate unique combination after ${maxAttempts} attempts`, {
            targetRarity,
            usedCount: used.size,
            lastKey: key,
            warning: 'Collection may have insufficient trait variety',
          });
          
          // If uniqueness is critical, throw error instead of using duplicate
          if (config.ensureUniqueness === true) {
            throw new Error(
              `Cannot generate unique trait combination for ${targetRarity} tier after ${maxAttempts} attempts. ` +
              `Collection may need more trait variety or adjusted rarity distribution. ` +
              `Currently ${used.size} unique combinations exist. ` +
              `Key: ${key.substring(0, 100)}`
            );
          }
          
          // Otherwise, log warning and use the duplicate (will break on next iteration)
          logWarning('Using duplicate combination (uniqueness not enforced)', {
            targetRarity,
            key,
            attempts,
          });
          break; // Exit loop and use the duplicate
        }
        
        // Continue loop to try again
        continue;
      } else {
        // No collision - we can use this combination
        consecutiveCollisions = 0;
        break; // Exit loop - found unique combination
      }
    }
    
    // GUARANTEED EXIT: Loop always terminates (either breaks on success/duplicate or reaches maxAttempts)
    
    // VALIDATION: Ensure we have a valid combination before returning
    // This guarantees the function always returns a valid combination or throws an error
    if (!combination || Object.keys(combination).length === 0) {
      throw new Error(
        `Failed to generate valid trait combination for ${targetRarity} tier after ${attempts} attempts. ` +
        `No traits could be selected. This may indicate the factory has no traits for the specified categories.`
      );
    }
    
    // Ensure key is set
    if (!key) {
      key = getCombinationKey(combination);
    }
    
    // Add to used set to prevent future collisions
    // Note: If we broke out with a duplicate, this will still add it (by design for non-critical uniqueness)
    // This ensures the used set is always updated
    used.add(key);
    
    // GUARANTEED RETURN: Function always returns a valid combination or throws an error above
    return combination;
  }
  
  /**
   * Calculate remaining distribution for additional combinations
   * Distributes remaining slots proportionally across rarity tiers
   */
  private static calculateRemainingDistribution(
    remaining: number,
    distribution: RarityDistribution,
    existingCombinations: TraitCombination[]
  ): Record<RarityTier, number> {
    // Count existing combinations by rarity
    const existingByRarity: Record<RarityTier, number> = {
      common: 0,
      uncommon: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
    };
    
    // Use RarityService to determine rarity (already imported)
    for (const combo of existingCombinations) {
      try {
        const rarity = RarityService.determineRarity({ combination: combo });
        // Type guard to ensure rarity is a valid RarityTier
        const validRarityTiers: RarityTier[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
        if (validRarityTiers.includes(rarity as RarityTier)) {
          existingByRarity[rarity as RarityTier]++;
        }
      } catch {
        // Skip if can't determine rarity
      }
    }
    
    // Calculate target distribution
    const targetDistribution = this.calculateDistribution(
      existingCombinations.length + remaining,
      distribution
    );
    
    // Calculate remaining needed per tier
    const remainingDistribution: Record<RarityTier, number> = {
      common: Math.max(0, targetDistribution.common - existingByRarity.common),
      uncommon: Math.max(0, targetDistribution.uncommon - existingByRarity.uncommon),
      rare: Math.max(0, targetDistribution.rare - existingByRarity.rare),
      epic: Math.max(0, targetDistribution.epic - existingByRarity.epic),
      legendary: Math.max(0, targetDistribution.legendary - existingByRarity.legendary),
    };
    
    // Normalize to remaining count (distribute any rounding errors to common)
    const totalRemaining = Object.values(remainingDistribution).reduce((a, b) => a + b, 0);
    if (totalRemaining !== remaining) {
      const diff = remaining - totalRemaining;
      remainingDistribution.common += diff;
    }
    
    return remainingDistribution;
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

