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
   */
  static async generateAvatars(
    listingId: string,
    combinations: TraitCombination[],
    config: TraitGenerationConfig
  ): Promise<GeneratedAvatar[]> {
    // Get base avatar from design set
    const baseAvatarUrl = await this.getBaseAvatar(listingId);
    
    const avatars: GeneratedAvatar[] = [];
    
    // Generate avatars in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < combinations.length; i += batchSize) {
      const batch = combinations.slice(i, i + batchSize);
      
      logger.info(`Generating avatar batch ${Math.floor(i / batchSize) + 1} for drop ${listingId}`, {
        listingId,
        batchStart: i + 1,
        batchEnd: Math.min(i + batchSize, combinations.length),
      });
      
      const batchAvatars = await Promise.all(
        batch.map(async (combination, index) => {
          const tokenNumber = i + index + 1;
          try {
            return await this.generateAvatar(
              baseAvatarUrl,
              combination,
              config.styleId,
              tokenNumber
            );
          } catch (error) {
            logger.error(`Failed to generate avatar for token ${tokenNumber}`, {
              listingId,
              tokenNumber,
              error: error instanceof Error ? error.message : String(error),
            });
            throw error;
          }
        })
      );
      
      avatars.push(...batchAvatars);
      
      // Update progress (approximate)
      const progress = Math.min(75, 25 + Math.floor((i + batchSize) / combinations.length * 50));
      await this.updateProgress(listingId, progress);
    }
    
    return avatars;
  }
  
  /**
   * Generate single avatar with traits
   */
  private static async generateAvatar(
    baseAvatarUrl: string,
    combination: TraitCombination,
    styleId: string,
    tokenNumber: number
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
    
    for (const category of traitOrder) {
      const trait = combination[category];
      if (!trait) continue;
      
      // Get trait prompt from factory
      const prompt = factory.generateTraitPrompt(category, trait.id);
      
      // Generate mask for trait area (optional, can be null for full image edits)
      const maskUrl = await this.generateMask(category, currentImageUrl);
      
      // Apply trait using Nano Banana Pro
      try {
        currentImageUrl = await this.applyTraitWithNanoBanana(
          currentImageUrl,
          prompt,
          maskUrl
        );
        
        // Track trait
        traits.push({
          trait_type: category,
          value: trait.name,
        });
      } catch (error) {
        logger.error(`Failed to apply trait ${trait.id} for token ${tokenNumber}`, {
          category,
          traitId: trait.id,
          tokenNumber,
          error: error instanceof Error ? error.message : String(error),
        });
        // Continue with other traits even if one fails
      }
    }
    
    // Determine rarity from combination
    const rarity = this.determineRarity(combination);
    
    return {
      tokenNumber,
      traits,
      rarity,
      avatarImageUrl: currentImageUrl,
    };
  }
  
  /**
   * Apply trait using Nano Banana Pro
   */
  private static async applyTraitWithNanoBanana(
    imageUrl: string,
    prompt: string,
    maskUrl: string | null
  ): Promise<string> {
    const replicate = this.getReplicate();
    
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
      
      const output = await replicate.run('google/nano-banana-pro', { input });
      
      // Output is typically an array of URLs or a single URL
      if (Array.isArray(output) && output.length > 0) {
        return typeof output[0] === 'string' ? output[0] : (output[0] as any).url || imageUrl;
      } else if (typeof output === 'string') {
        return output;
      } else {
        // Fallback to original image if output format is unexpected
        logger.warn('Unexpected output format from Nano Banana Pro', { output });
        return imageUrl;
      }
    } catch (error) {
      logger.error('Nano Banana Pro API error', {
        error: error instanceof Error ? error.message : String(error),
        prompt: prompt.substring(0, 100),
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

