/**
 * Type declarations for the 'replicate' package
 * This file provides TypeScript definitions for the replicate npm package
 */

declare module 'replicate' {
  interface ReplicateOptions {
    auth?: string;
    baseUrl?: string;
  }

  class Replicate {
    constructor(options?: ReplicateOptions);
    run(model: string, options: { input: any }): Promise<any>;
  }

  export default Replicate;
}

