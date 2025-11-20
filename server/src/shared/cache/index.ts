/**
 * Cache exports
 */

export * from './cache.interface';
export * from './memory-cache';
export * from './cache-strategies';

// Export default cache instance
export { memoryCache as cache } from './memory-cache';

