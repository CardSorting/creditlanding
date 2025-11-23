/**
 * Trait Application Handler
 * Unified handler for trait application operations
 * Single source of truth for trait application logic
 * 
 * This service uses Replicate with google/nano-banana-pro model.
 * It works exactly like the Gemini service but WITHOUT rate limiting:
 * - Prompt-only application (no masking)
 * - Base image + prompt = edited result
 * - No rate limiting (for automated batch generation)
 * 
 * Principles:
 * - Single Responsibility: Handles trait application only
 * - DRY: No duplication of trait application patterns
 * - Clear Interface: Easy to understand and use
 * - Matches Gemini approach: Prompt-only, no masking
 */

import Replicate from 'replicate';
import { ConfigurationService } from './configurationService';
import { AvatarGenerationOperationExecutor } from '../avatarGenerationServiceFactory';
import { logDebug, logWarning } from '../avatarGenerationHelpers';
import { OPERATION_NAMES, ERROR_MESSAGES } from './constants';
import type { TraitApplicationInput, TraitApplicationResult } from './types';

// Re-export types for backwards compatibility
export type { TraitApplicationInput, TraitApplicationResult } from './types';

/**
 * Unified Trait Application Handler
 * Single source of truth for trait application operations
 */
export class TraitApplicationHandler {
  private static replicate: Replicate | null = null;

  /**
   * Get Replicate client (singleton)
   */
  private static getReplicate(): Replicate {
    if (!this.replicate) {
      const apiToken = process.env.REPLICATE_API_TOKEN;
      if (!apiToken) {
        throw new Error(ERROR_MESSAGES.REPLICATE_TOKEN_MISSING);
      }
      this.replicate = new Replicate({ auth: apiToken });
    }
    return this.replicate;
  }

  /**
   * Apply trait to image (unified method)
   * This is the single source of truth for trait application
   */
  static async applyTrait(input: TraitApplicationInput): Promise<TraitApplicationResult> {
    const startTime = Date.now();
    
    // Use centralized executor (handles circuit breaker, retry, metrics, logging)
    const result = await AvatarGenerationOperationExecutor.executeOperation(
      async () => this.executeTraitApplication(input),
      input,
      {
        listingId: input.listingId,
        tokenNumber: input.tokenNumber,
        category: input.category,
        operationName: OPERATION_NAMES.TRAIT_APPLICATION,
      }
    );

    if (!result.success || !result.result) {
      throw result.error || new Error('Trait application failed');
    }

    return {
      imageUrl: result.result,
      duration: result.duration,
      success: true,
    };
  }

  /**
   * Execute actual trait application (core logic only)
   */
  private static async executeTraitApplication(
    input: TraitApplicationInput
  ): Promise<string> {
    const replicate = this.getReplicate();
    const timeoutConfig = ConfigurationService.getTimeoutConfig();

    // Nano Banana Pro API input - prompt-only application (no masking)
    // Matches Gemini service approach: base image + prompt = edited result
    // No rate limiting (for automated batch generation)
    // 
    // API Schema (google/nano-banana-pro):
    // - prompt: text description of the image to generate
    // - image_input: array of input images (URLs) - supports up to 14 images
    // - aspect_ratio: "match_input_image" (default) or specific ratio
    // - resolution: "2K" (default) or other resolution
    // - output_format: "jpg" (default) or other format
    // - safety_filter_level: "block_only_high" (default), "block_medium_and_above", or "block_low_and_above"
    //
    // Output: URI (string) of generated image
    const apiInput: {
      prompt: string;
      image_input: string[];
      aspect_ratio?: string;
      resolution?: string;
      output_format?: string;
      safety_filter_level?: string;
    } = {
      prompt: input.prompt,
      image_input: [input.imageUrl], // Array of image URLs (user-selected avatar's outputImageUrl)
      aspect_ratio: 'match_input_image', // Match the input image aspect ratio
      resolution: '2K', // 2K resolution for high quality
      output_format: 'jpg', // JPG format for smaller file sizes
      safety_filter_level: 'block_only_high', // Most permissive safety filter
    };

    logDebug('Calling Nano Banana Pro API (prompt-only)', {
      tokenNumber: input.tokenNumber,
      category: input.category,
      promptLength: input.prompt.length,
      hasImage: !!input.imageUrl,
    });

    // Apply timeout using centralized helper
    const apiCall = () => replicate.run('google/nano-banana-pro', { input: apiInput });
    const output = await AvatarGenerationOperationExecutor.withTimeout(
      apiCall,
      timeoutConfig.traitApplicationTimeout,
      OPERATION_NAMES.TRAIT_APPLICATION
    );

    // Parse output (centralized logic)
    return this.parseApiOutput(output, input.imageUrl, input);
  }

  /**
   * Parse API output (centralized logic)
   * 
   * Output schema: URI (string) of the generated image
   */
  private static parseApiOutput(
    output: any,
    fallbackUrl: string,
    context: TraitApplicationInput
  ): string {
    // Output is a URI (string) according to API schema
    if (typeof output === 'string') {
      return output;
    }
    
    // Handle array output (if API returns array of URIs)
    if (Array.isArray(output) && output.length > 0) {
      const firstOutput = output[0];
      if (typeof firstOutput === 'string') {
        return firstOutput;
      }
      // If array contains objects with url property
      if (firstOutput && typeof firstOutput === 'object' && firstOutput.url) {
        return firstOutput.url;
      }
    }
    
    // Fallback to original image if output format is unexpected
    logWarning('Unexpected output format from Nano Banana Pro', {
      tokenNumber: context.tokenNumber,
      category: context.category,
      outputType: typeof output,
      isArray: Array.isArray(output),
      outputSample: typeof output === 'object' ? JSON.stringify(output).substring(0, 100) : output,
    });
    
    return fallbackUrl;
  }
}

