/**
 * Drop Avatar Generation Service
 * Handles avatar generation using Nano Banana Pro via Replicate API
 * Implements industry-standard patterns: circuit breaker, retry with jitter, metrics, config management
 */

import { StyleFactory } from '../../../shared/utils/styleFactory';
import { TraitCombination, TraitGenerationConfig } from '../../../shared/utils/styleFactory/types';
import { GeneratedAvatar } from './dropTraitGenerationService';
import { AvatarGenerationOperationExecutor } from './avatarGenerationServiceFactory';
import { avatarGenerationMetrics } from './avatarGenerationMetrics';
import {
  delay,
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
import {
  RarityService,
  ConfigurationService,
  ProgressTracker,
  PROGRESS_STAGES,
  TRAIT_APPLICATION_ORDER,
  ERROR_MESSAGES,
  OPERATION_NAMES,
} from './avatarGeneration';

/**
 * Drop Avatar Generation Service
 * Centralized service using factory pattern and helpers for maintainability
 * 
 * Architecture:
 * - Uses AvatarGenerationOperationExecutor for all API calls (single source of truth)
 * - Uses centralized services (BaseAvatarService, RarityService, etc.)
 * - Uses centralized helpers to reduce boilerplate
 * - Clear separation of concerns
 */
export class DropAvatarGenerationService {
  /**
   * Get configuration (delegated to centralized configuration service)
   */
  private static getConfig() {
    return ConfigurationService.getConfig();
  }
  
  /**
   * Get rate limit config (delegated to centralized configuration service)
   */
  private static getRateLimitConfig() {
    return ConfigurationService.getRateLimitConfig();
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
    baseImageUrl: string, // User-selected base image (from frontend)
    startTokenNumber: number = 1,
    onAvatarGenerated?: (avatar: GeneratedAvatar) => Promise<void>,
    onError?: (error: Error, tokenNumber: number) => boolean // Return true to continue, false to stop
  ): Promise<GeneratedAvatar[]> {
    // Base image is provided by user selection (from frontend)
    // No need to fetch from database - user selects their avatar image
    
    const avatars: GeneratedAvatar[] = [];
    const totalCombinations = combinations.length;
    
    logInfo('Starting sequential avatar generation', {
      listingId,
      totalCombinations,
      startTokenNumber,
      incrementalStorage: !!onAvatarGenerated,
    });
    
    const PROGRESS_START = PROGRESS_STAGES.AVATAR_GENERATION.start;
    const PROGRESS_RANGE = PROGRESS_STAGES.AVATAR_GENERATION.end - PROGRESS_STAGES.AVATAR_GENERATION.start;
    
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
            baseImageUrl, // User-selected base image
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
        
        // Update progress using centralized progress tracker
        const progress = ProgressTracker.calculateStageProgress({
          name: OPERATION_NAMES.AVATAR_GENERATION,
          startPercent: PROGRESS_STAGES.AVATAR_GENERATION.start,
          endPercent: PROGRESS_STAGES.AVATAR_GENERATION.end,
          current: i + 1,
          total: totalCombinations,
        });
        await ProgressTracker.updateProgress({ listingId, status: 'generating', progress });
        
        // Delay between avatars (using centralized config)
        if (i < totalCombinations - 1) {
          const rateLimitConfig = this.getRateLimitConfig();
          await delay(rateLimitConfig.avatarDelayMs);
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
    
    // Apply traits in order (using centralized constants)
    const traitOrder = TRAIT_APPLICATION_ORDER as Array<keyof TraitCombination>;
    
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
        
        logDebug(`Applying trait ${processedTraits}/${totalTraits} (prompt-only)`, {
          listingId,
          tokenNumber,
          category,
          traitId: trait.id,
          traitName: trait.name,
          progress: createProgressMessage(processedTraits, totalTraits, 'Trait'),
        });
      
        // Apply trait using Nano Banana Pro (prompt-only, no masking)
        // Traits are applied sequentially via prompt submission
        // Each trait uses the result from the previous trait as the new base image
        currentImageUrl = await this.applyTraitWithNanoBanana(
          currentImageUrl,
          prompt,
          tokenNumber,
          category,
          listingId
        );
        
        // Track trait after successful application
        traits.push({
          trait_type: category,
          value: trait.name,
        });
        
        // Delay between trait applications (using centralized config)
        if (processedTraits < totalTraits) {
          const rateLimitConfig = this.getRateLimitConfig();
          await delay(rateLimitConfig.traitDelayMs);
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
        
        // Fail the entire avatar generation to ensure quality (using centralized error messages)
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(ERROR_MESSAGES.TRAIT_APPLICATION_FAILED(trait.name, category, tokenNumber, errorMessage));
      }
    }
    
    // Determine rarity from combination (using centralized rarity service)
    const rarity = RarityService.determineRarity({ combination });
    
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
   * No masking - traits applied via prompt-only approach
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    tokenNumber?: number,
    category?: string,
    listingId?: string
  ): Promise<string> {
    // Use centralized trait application handler (single source of truth)
    const { TraitApplicationHandler } = await import('./avatarGeneration/traitApplicationHandler');
    
    const result = await TraitApplicationHandler.applyTrait({
      imageUrl,
      prompt,
      tokenNumber,
      category,
      listingId,
    });
    
    return result.imageUrl;
  }
  
  /**
   * Clear base avatar cache (delegated to BaseAvatarService)
   * @deprecated Base avatar is now user-selected, not cached from database
   */
  static clearBaseAvatarCache(listingId?: string): void {
    // Base avatar is now user-selected from frontend, no cache to clear
    logDebug('Base avatar cache clear called (no-op)', { listingId });
  }
}

