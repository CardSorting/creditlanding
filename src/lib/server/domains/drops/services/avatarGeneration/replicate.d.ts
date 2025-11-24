/**
 * Type declarations for the 'replicate' package
 * This file provides TypeScript definitions for the replicate npm package
 */

declare module 'replicate' {
  interface ReplicateOptions {
    auth?: string;
    baseUrl?: string;
  }

  /**
   * Input schema for google/nano-banana-pro model
   */
  interface NanoBananaProInput {
    prompt: string;
    resolution?: string; // Default: "2K"
    image_input?: string[]; // Array of image URLs (supports up to 14 images), Default: []
    aspect_ratio?: string; // Default: "match_input_image"
    output_format?: string; // Default: "jpg"
    safety_filter_level?: 'block_low_and_above' | 'block_medium_and_above' | 'block_only_high'; // Default: "block_only_high"
  }

  class Replicate {
    constructor(options?: ReplicateOptions);
    run(
      model: 'google/nano-banana-pro',
      options: { input: NanoBananaProInput }
    ): Promise<string | string[]>; // Returns URI(s) as string(s)
    run(model: string, options: { input: any }): Promise<any>; // Generic fallback
  }

  export default Replicate;
}

