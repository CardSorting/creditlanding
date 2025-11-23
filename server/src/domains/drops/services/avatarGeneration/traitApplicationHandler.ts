/**
 * Trait Application Handler
 * Unified handler for trait application operations
 * Single source of truth for trait application logic
 * 
 * Principles:
 * - Single Responsibility: Handles trait application only
 * - DRY: No duplication of trait application patterns
 * - Clear Interface: Easy to understand and use
 */

import Replicate from 'replicate';
import { getAvatarGenerationConfig } from '../avatarGenerationConfig';
import { AvatarGenerationOperationExecutor } from '../avatarGenerationServiceFactory';
import { logDebug, logWarning } from '../avatarGenerationHelpers';

export interface TraitApplicationInput {
  imageUrl: string;
  prompt: string;
  maskUrl: string | null;
  tokenNumber?: number;
  category?: string;
  listingId?: string;
}

export interface TraitApplicationResult {
  imageUrl: string;
  duration: number;
  success: boolean;
}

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
        throw new Error('REPLICATE_API_TOKEN environment variable is not set');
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
        operationName: 'trait-application',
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
    const config = getAvatarGenerationConfig();

    const apiInput: any = {
      prompt: input.prompt,
      image: input.imageUrl,
      aspect_ratio: '1:1',
      num_outputs: 1,
      guidance_scale: 7.5,
      num_inference_steps: 50,
    };

    if (input.maskUrl) {
      apiInput.mask = input.maskUrl;
    }

    logDebug('Calling Nano Banana Pro API', {
      tokenNumber: input.tokenNumber,
      category: input.category,
      hasMask: !!input.maskUrl,
      promptLength: input.prompt.length,
    });

    // Apply timeout using centralized helper
    const apiCall = () => replicate.run('google/nano-banana-pro', { input: apiInput });
    const output = await AvatarGenerationOperationExecutor.withTimeout(
      apiCall,
      config.traitApplicationTimeout,
      'Trait application'
    );

    // Parse output (centralized logic)
    return this.parseApiOutput(output, input.imageUrl, input);
  }

  /**
   * Parse API output (centralized logic)
   */
  private static parseApiOutput(
    output: any,
    fallbackUrl: string,
    context: TraitApplicationInput
  ): string {
    if (Array.isArray(output) && output.length > 0) {
      return typeof output[0] === 'string' 
        ? output[0] 
        : (output[0] as any).url || fallbackUrl;
    }
    
    if (typeof output === 'string') {
      return output;
    }

    // Fallback to original image
    logWarning('Unexpected output format from Nano Banana Pro', {
      tokenNumber: context.tokenNumber,
      category: context.category,
      outputType: typeof output,
    });
    
    return fallbackUrl;
  }
}

