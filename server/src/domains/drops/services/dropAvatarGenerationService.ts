/**
 * Drop Avatar Generation Service
 * Handles avatar generation using Nano Banana Pro via Replicate API
 */

import Replicate from 'replicate';
import logger from '../../../shared/utils/logger';
import { StyleFactory } from '../../../shared/utils/styleFactory';
import { TraitCombination, TraitGenerationConfig } from '../../../shared/utils/styleFactory/types';
import { getDatabasePool } from '../utils/database';
import { GeneratedAvatar } from './dropTraitGenerationService';

export class DropAvatarGenerationService {
  private static replicate: Replicate | null = null;
  
  /**
   * Get Replicate client instance
   */
  private static getReplicate(): Replicate {
    if (!this.replicate) {
      const apiToken = process.env.REPLICATE_API_TOKEN;
      if (!apiToken) {
        throw new Error('REPLICATE_API_TOKEN environment variable is not set');
      }
      this.replicate = new Replicate({ auth: apiToken });
    }
    return this.replicate;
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
    onAvatarGenerated?: (avatar: GeneratedAvatar) => Promise<void>
  ): Promise<GeneratedAvatar[]> {
    // Get base avatar from design set
    const baseAvatarUrl = await this.getBaseAvatar(listingId);
    
    const avatars: GeneratedAvatar[] = [];
    const totalCombinations = combinations.length;
    const startProgress = 25; // Starting at 25% (after trait combination generation)
    const progressRange = 50; // 25% to 75% for avatar generation
    
    logger.info(`Starting sequential avatar generation for drop ${listingId}`, {
      listingId,
      totalCombinations,
      startTokenNumber,
      incrementalStorage: !!onAvatarGenerated,
    });
    
    // Process avatars sequentially (one at a time) to ensure traits are handled one by one
    for (let i = 0; i < totalCombinations; i++) {
      const combination = combinations[i];
      const tokenNumber = startTokenNumber + i; // Use provided offset
      
      try {
        logger.debug(`Generating avatar ${i + 1}/${totalCombinations} (token #${tokenNumber}) for drop ${listingId}`, {
          listingId,
          tokenNumber,
          index: i + 1,
          totalCombinations,
        });
        
        // Generate avatar with traits (traits are processed sequentially within generateAvatar)
        const avatar = await this.generateAvatar(
          baseAvatarUrl,
          combination,
          config.styleId,
          tokenNumber,
          listingId
        );
        
        avatars.push(avatar);
        
        // Store incrementally if callback provided (prevents memory buildup)
        if (onAvatarGenerated) {
          try {
            await onAvatarGenerated(avatar);
            logger.debug(`Stored avatar incrementally for token ${tokenNumber}`, {
              listingId,
              tokenNumber,
            });
          } catch (storageError) {
            logger.error(`Failed to store avatar incrementally for token ${tokenNumber}`, {
              listingId,
              tokenNumber,
              error: storageError instanceof Error ? storageError.message : String(storageError),
            });
            // Continue processing but log the error
            // The avatar is still in memory for batch storage fallback
          }
        }
        
        // Update progress after each avatar (more granular progress tracking)
        // Progress is based on all combinations, not just remaining ones
        const progress = startProgress + Math.floor((i + 1) / totalCombinations * progressRange);
        await this.updateProgress(listingId, progress);
        
        // Small delay between avatars to avoid overwhelming the API
        // Only delay if not the last avatar
        if (i < totalCombinations - 1) {
          await this.delay(100); // 100ms delay between avatars
        }
        
      } catch (error) {
        logger.error(`Failed to generate avatar for token ${tokenNumber}`, {
          listingId,
          tokenNumber,
          index: i + 1,
          totalCombinations,
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        });
        
        // Decide on error strategy: fail fast for now
        // Could be made configurable to allow partial completion
        throw error;
      }
    }
    
    logger.info(`Completed avatar generation for drop ${listingId}`, {
      listingId,
      totalGenerated: avatars.length,
      totalExpected: totalCombinations,
      startTokenNumber,
    });
    
    return avatars;
  }
  
  /**
   * Utility method to add delay between operations
   */
  private static async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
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
    
    logger.debug(`Processing ${totalTraits} traits for token ${tokenNumber}`, {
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
        
        logger.debug(`Applying trait ${processedTraits}/${totalTraits} for token ${tokenNumber}`, {
          listingId,
          tokenNumber,
          category,
          traitId: trait.id,
          traitName: trait.name,
          progress: `${processedTraits}/${totalTraits}`,
        });
        
        // Generate mask for trait area (optional, can be null for full image edits)
        const maskUrl = await this.generateMask(category, currentImageUrl);
        
        // Apply trait using Nano Banana Pro (sequential processing)
        currentImageUrl = await this.applyTraitWithNanoBanana(
          currentImageUrl,
          prompt,
          maskUrl,
          tokenNumber,
          category
        );
        
        // Track trait after successful application
        traits.push({
          trait_type: category,
          value: trait.name,
        });
        
        // Small delay between trait applications to prevent API rate limiting
        // Only delay if not the last trait
        if (processedTraits < totalTraits) {
          await this.delay(50); // 50ms delay between trait applications
        }
        
      } catch (error) {
        logger.error(`Failed to apply trait ${trait.id} for token ${tokenNumber}`, {
          listingId,
          category,
          traitId: trait.id,
          traitName: trait.name,
          tokenNumber,
          processedTraits,
          totalTraits,
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        });
        
        // Decide whether to continue or fail:
        // Option 1: Continue with other traits (current behavior)
        // Option 2: Fail the entire avatar generation
        // Using Option 2 for now to ensure quality - can be made configurable
        throw new Error(
          `Failed to apply trait "${trait.name}" (${category}) for token ${tokenNumber}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    // Determine rarity from combination
    const rarity = this.determineRarity(combination);
    
    logger.debug(`Successfully generated avatar for token ${tokenNumber}`, {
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
   * Processes one trait at a time with detailed logging, error handling, and retry logic
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    maskUrl: string | null,
    tokenNumber?: number,
    category?: string
  ): Promise<string> {
    const maxRetries = 3;
    const baseRetryDelay = 1000; // 1 second base delay
    
    let lastError: Error | unknown;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.executeTraitApplication(
          imageUrl,
          prompt,
          maskUrl,
          tokenNumber,
          category,
          attempt
        );
      } catch (error) {
        lastError = error;
        
        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          break;
        }
        
        // Calculate exponential backoff delay
        const retryDelay = baseRetryDelay * Math.pow(2, attempt - 1);
        
        logger.warn(`Trait application failed, retrying (attempt ${attempt}/${maxRetries})`, {
          tokenNumber,
          category,
          attempt,
          maxRetries,
          retryDelay: `${retryDelay}ms`,
          error: error instanceof Error ? error.message : String(error),
        });
        
        // Wait before retrying
        await this.delay(retryDelay);
      }
    }
    
    // All retries exhausted
    const errorMessage = lastError instanceof Error 
      ? lastError.message 
      : String(lastError);
    
    logger.error(`Trait application failed after ${maxRetries} attempts`, {
      tokenNumber,
      category,
      maxRetries,
      finalError: errorMessage,
    });
    
    throw lastError;
  }
  
  /**
   * Execute a single trait application attempt
   */
  private static async executeTraitApplication(
    imageUrl: string,
    prompt: string,
    maskUrl: string | null,
    tokenNumber: number | undefined,
    category: string | undefined,
    attempt: number
  ): Promise<string> {
    const replicate = this.getReplicate();
    const startTime = Date.now();
    
    try {
      const input: any = {
        prompt: prompt,
        image: imageUrl,
        aspect_ratio: '1:1',
        num_outputs: 1,
        guidance_scale: 7.5,
        num_inference_steps: 50,
      };
      
      // Add mask if provided
      if (maskUrl) {
        input.mask = maskUrl;
      }
      
      logger.debug(`Calling Nano Banana Pro API for trait application`, {
        tokenNumber,
        category,
        attempt,
        hasMask: !!maskUrl,
        promptLength: prompt.length,
      });
      
      const output = await replicate.run('google/nano-banana-pro', { input });
      
      const duration = Date.now() - startTime;
      
      logger.debug(`Nano Banana Pro API call completed`, {
        tokenNumber,
        category,
        attempt,
        duration: `${duration}ms`,
      });
      
      // Output is typically an array of URLs or a single URL
      let resultUrl: string;
      
      if (Array.isArray(output) && output.length > 0) {
        resultUrl = typeof output[0] === 'string' 
          ? output[0] 
          : (output[0] as any).url || imageUrl;
      } else if (typeof output === 'string') {
        resultUrl = output;
      } else {
        // Fallback to original image if output format is unexpected
        logger.warn('Unexpected output format from Nano Banana Pro', { 
          tokenNumber,
          category,
          attempt,
          outputType: typeof output,
          output: output,
        });
        resultUrl = imageUrl;
      }
      
      return resultUrl;
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      logger.error('Nano Banana Pro API error', {
        tokenNumber,
        category,
        attempt,
        duration: `${duration}ms`,
        error: error instanceof Error ? error.message : String(error),
        prompt: prompt.substring(0, 100),
        stack: error instanceof Error ? error.stack : undefined,
      });
      
      throw error;
    }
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
   * Get base avatar from design set
   */
  private static async getBaseAvatar(listingId: string): Promise<string> {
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
    
    return designResult.rows[0].image_data_url;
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

