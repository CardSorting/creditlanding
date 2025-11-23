/**
 * Drop Avatar Generation Service
 * Handles avatar generation using Nano Banana Pro via Replicate API
 * Implements industry-standard patterns: circuit breaker, retry with jitter, metrics, config management
 */

import { StyleFactory } from '../../../shared/utils/styleFactory';
import { TraitCombination, TraitGenerationConfig } from '../../../shared/utils/styleFactory/types';
import { getDatabasePool } from '../utils/database';
import { GeneratedAvatar } from './dropTraitGenerationService';
import { getAvatarGenerationConfig } from './avatarGenerationConfig';
import { AvatarGenerationOperationExecutor, AvatarGenerationServiceFactory } from './avatarGenerationServiceFactory';
import { avatarGenerationMetrics } from './avatarGenerationMetrics';
import {
  delay,
  getAvatarDelay,
  getTraitDelay,
  startGenerationTiming,
  completeGenerationTiming,
  logError,
  logWarning,
  logInfo,
  logDebug,
  validateAvatar,
  calculateProgress,
  formatDuration,
  createProgressMessage,
  type ErrorContext,
} from './avatarGenerationHelpers';

/**
 * Drop Avatar Generation Service
 * Centralized service using factory pattern and helpers for maintainability
 * 
 * Architecture:
 * - Uses AvatarGenerationOperationExecutor for all API calls (single source of truth)
 * - Uses centralized helpers to reduce boilerplate
 * - Clear separation of concerns
 */
export class DropAvatarGenerationService {
  // Cache for base avatars (keyed by listingId) - single source of truth for base avatars
  private static baseAvatarCache: Map<string, string> = new Map();
  
  /**
   * Get configuration (delegated to centralized config)
   */
  private static getConfig() {
    return getAvatarGenerationConfig();
  }
  
  /**
   * Generate avatars for all trait combinations
   * Processes avatars sequentially to ensure traits are handled one by one
   * Supports incremental storage via callback and resume from a starting token number
   */
  static async generateAvatars(
    listingId: string,
    combinations: TraitCombination[],
    config: TraitGenerationConfig,
    startTokenNumber: number = 1,
    onAvatarGenerated?: (avatar: GeneratedAvatar) => Promise<void>,
    onError?: (error: Error, tokenNumber: number) => boolean // Return true to continue, false to stop
  ): Promise<GeneratedAvatar[]> {
    // Get base avatar from design set
    const baseAvatarUrl = await this.getBaseAvatar(listingId);
    
    const avatars: GeneratedAvatar[] = [];
    const totalCombinations = combinations.length;
    
    logInfo('Starting sequential avatar generation', {
      listingId,
      totalCombinations,
      startTokenNumber,
      incrementalStorage: !!onAvatarGenerated,
    });
    
    const generationConfig = this.getConfig();
    const PROGRESS_START = 25; // Starting at 25% (after trait combination generation)
    const PROGRESS_RANGE = 50; // 25% to 75% for avatar generation
    
    // Process avatars sequentially (one at a time) to ensure traits are handled one by one
    for (let i = 0; i < totalCombinations; i++) {
      const combination = combinations[i];
      const tokenNumber = startTokenNumber + i; // Use provided offset
      
      try {
        const progressMsg = createProgressMessage(i + 1, totalCombinations, 'Avatar generation');
        logDebug(`Generating avatar ${progressMsg} (token #${tokenNumber})`, {
          listingId,
          tokenNumber,
          index: i + 1,
          totalCombinations,
        });
      
        // Track generation start (centralized helper)
        const genTiming = startGenerationTiming();
        
        // Generate avatar with traits (traits are processed sequentially within generateAvatar)
        let avatar: GeneratedAvatar;
        let generationSuccess = false;
        
        try {
          avatar = await this.generateAvatar(
            baseAvatarUrl,
            combination,
            config.styleId, // This is TraitGenerationConfig, not AvatarGenerationConfig
            tokenNumber,
            listingId
          );
          
          // Validate avatar before proceeding
          if (!validateAvatar(avatar)) {
            throw new Error(`Invalid avatar generated for token ${tokenNumber}`);
          }
          
          generationSuccess = true;
        } catch (error) {
          generationSuccess = false;
          throw error;
        } finally {
          // Record generation completion (centralized helper)
          completeGenerationTiming(genTiming, generationSuccess);
        }
        
        avatars.push(avatar);
        
        // Store incrementally if callback provided (prevents memory buildup)
        if (onAvatarGenerated) {
          try {
            await onAvatarGenerated(avatar);
            logDebug('Stored avatar incrementally', { listingId, tokenNumber });
          } catch (storageError) {
            logError('Failed to store avatar incrementally', storageError, {
              listingId,
              tokenNumber,
            });
            // Continue processing but log the error
            // The avatar is still in memory for batch storage fallback
          }
        }
        
        // Update progress using centralized helper
        const progress = calculateProgress(i + 1, totalCombinations, PROGRESS_START, PROGRESS_START + PROGRESS_RANGE);
        await this.updateProgress(listingId, progress);
        
        // Delay between avatars (centralized helper with config)
        if (i < totalCombinations - 1) {
          await delay(getAvatarDelay());
        }
        
      } catch (error) {
        const errorContext: ErrorContext = {
          listingId,
          tokenNumber,
          index: i + 1,
          totalCombinations,
        };
        
        // Handle error with callback if provided
        if (onError && error instanceof Error) {
          const shouldContinue = onError(error, tokenNumber);
          if (shouldContinue) {
            // Continue with next avatar (partial success)
            logWarning('Continuing generation after error', errorContext);
            continue;
          } else {
            // Stop processing
            logError('Avatar generation failed, stopping', error, errorContext);
            throw error;
          }
        }
        
        // Default: fail fast if no error handler
        logError('Avatar generation failed', error, errorContext);
        throw error;
      }
    }
    
    logInfo('Completed avatar generation', {
      listingId,
      totalGenerated: avatars.length,
      totalExpected: totalCombinations,
      startTokenNumber,
    });
    
    return avatars;
  }
  
  
  /**
   * Generate single avatar with traits
   * Processes traits sequentially (one by one) to ensure proper ordering
   */
  private static async generateAvatar(
    baseAvatarUrl: string,
    combination: TraitCombination,
    styleId: string,
    tokenNumber: number,
    listingId?: string
  ): Promise<GeneratedAvatar> {
    const factory = StyleFactory.create(styleId);
    let currentImageUrl = baseAvatarUrl;
    
    // Apply traits in order (background first, effects last)
    const traitOrder: Array<keyof TraitCombination> = [
      'background',
      'eyes',
      'expression',
      'clothing',
      'accessories',
      'specialEffects',
    ];
    
    const traits: Array<{ trait_type: string; value: string }> = [];
    const totalTraits = traitOrder.filter(cat => combination[cat]).length;
    let processedTraits = 0;
    
    logDebug(`Processing ${totalTraits} traits for token`, {
      listingId,
      tokenNumber,
      totalTraits,
    });
    
    // Process traits sequentially (one by one)
    for (const category of traitOrder) {
      const trait = combination[category];
      if (!trait) continue;
      
      processedTraits++;
      
      try {
      // Get trait prompt from factory
      const prompt = factory.generateTraitPrompt(category, trait.id);
        
        logDebug(`Applying trait ${processedTraits}/${totalTraits}`, {
          listingId,
          tokenNumber,
          category,
          traitId: trait.id,
          traitName: trait.name,
          progress: createProgressMessage(processedTraits, totalTraits, 'Trait'),
        });
      
      // Generate mask for trait area (optional, can be null for full image edits)
      const maskUrl = await this.generateMask(category, currentImageUrl);
      
        // Apply trait using Nano Banana Pro (sequential processing)
        // Uses centralized trait application handler (single source of truth)
        currentImageUrl = await this.applyTraitWithNanoBanana(
          currentImageUrl,
          prompt,
          maskUrl,
          tokenNumber,
          category,
          listingId
        );
        
        // Track trait after successful application
        traits.push({
          trait_type: category,
          value: trait.name,
        });
        
        // Delay between trait applications (centralized helper with config)
        if (processedTraits < totalTraits) {
          await delay(getTraitDelay());
        }
        
      } catch (error) {
        logError('Failed to apply trait', error, {
          listingId,
          category,
          traitId: trait.id,
          traitName: trait.name,
          tokenNumber,
          processedTraits,
          totalTraits,
        });
        
        // Fail the entire avatar generation to ensure quality
        throw new Error(
          `Failed to apply trait "${trait.name}" (${category}) for token ${tokenNumber}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    // Determine rarity from combination
    const rarity = this.determineRarity(combination);
    
    logDebug('Successfully generated avatar', {
      listingId,
      tokenNumber,
      traitsApplied: traits.length,
      rarity,
    });
    
    return {
      tokenNumber,
      traits,
      rarity,
      avatarImageUrl: currentImageUrl,
    };
  }
  
  /**
   * Apply trait using Nano Banana Pro
   * Uses centralized trait application handler (single source of truth)
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    maskUrl: string | null,
    tokenNumber?: number,
    category?: string,
    listingId?: string
  ): Promise<string> {
    // Use centralized trait application handler (single source of truth)
    const { TraitApplicationHandler } = await import('./avatarGeneration/traitApplicationHandler');
    
    const result = await TraitApplicationHandler.applyTrait({
      imageUrl,
      prompt,
      maskUrl,
      tokenNumber,
      category,
      listingId,
    });
    
    return result.imageUrl;
  }
  
  /**
   * Generate mask for trait area
   * Returns null if no mask is needed (full image edit)
   */
  private static async generateMask(
    category: string,
    imageUrl: string
  ): Promise<string | null> {
    // For now, return null to allow full image edits
    // In the future, this could generate masks for specific regions
    // (e.g., eyes region, clothing region, etc.)
    return null;
  }
  
  /**
   * Get base avatar from design set (with caching)
   */
  private static async getBaseAvatar(listingId: string): Promise<string> {
    // Check cache first (single source of truth for base avatars)
    if (this.baseAvatarCache.has(listingId)) {
      logDebug('Using cached base avatar', { listingId });
      return this.baseAvatarCache.get(listingId)!;
    }
    
    const pool = getDatabasePool();
    
    const result = await pool.query<{
      design_set_id: string;
    }>(
      `
        SELECT design_set_id
        FROM marketplace_listings
        WHERE id = $1
      `,
      [listingId]
    );
    
    if (result.rows.length === 0) {
      throw new Error(`Listing ${listingId} not found`);
    }
    
    const designSetId = result.rows[0].design_set_id;
    
    // Get the first design image from the design set
    // This assumes designs are stored with image URLs
    // Adjust based on your actual schema
    const designResult = await pool.query<{
      image_data_url: string;
    }>(
      `
        SELECT image_data_url
        FROM user_designs
        WHERE design_set_id = $1
        AND deleted_at IS NULL
        ORDER BY created_at ASC
        LIMIT 1
      `,
      [designSetId]
    );
    
    if (designResult.rows.length === 0) {
      throw new Error(`No designs found for design set ${designSetId}`);
    }
    
    const baseAvatarUrl = designResult.rows[0].image_data_url;
    
    // Cache the result (single source of truth)
    this.baseAvatarCache.set(listingId, baseAvatarUrl);
    logDebug('Cached base avatar', { listingId });
    
    return baseAvatarUrl;
  }
  
  /**
   * Clear base avatar cache for a listing (useful for testing or when base avatar changes)
   */
  static clearBaseAvatarCache(listingId?: string): void {
    if (listingId) {
      this.baseAvatarCache.delete(listingId);
      logDebug('Cleared base avatar cache', { listingId });
    } else {
      this.baseAvatarCache.clear();
      logDebug('Cleared all base avatar caches');
    }
  }
  
  /**
   * Determine rarity from trait combination
   */
  private static determineRarity(combination: TraitCombination): 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' {
    const rarities: Array<'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'> = [];
    
    Object.values(combination).forEach(trait => {
      if (trait) {
        rarities.push(trait.rarity);
      }
    });
    
    // Use the rarest trait as the overall rarity
    const rarityOrder: Array<'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'> = [
      'common',
      'uncommon',
      'rare',
      'epic',
      'legendary',
    ];
    
    let maxRarity = 'common' as 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    let maxIndex = 0;
    
    for (const rarity of rarities) {
      const index = rarityOrder.indexOf(rarity);
      if (index > maxIndex) {
        maxIndex = index;
        maxRarity = rarity;
      }
    }
    
    return maxRarity;
  }
  
  /**
   * Update generation progress
   */
  private static async updateProgress(
    listingId: string,
    progress: number
  ): Promise<void> {
    const pool = getDatabasePool();
    
    await pool.query(
      `
        UPDATE marketplace_listings
        SET drop_generation_progress = $1, updated_at = NOW()
        WHERE id = $2
      `,
      [progress, listingId]
    );
  }
}

