/**
 * Cache exports
 */

export * from './cache.interface';
export * from './memory-cache';
export * from './advanced-memory-cache';
export * from './cache-strategies';
export * from './cache-warming';
export * from './cache-invalidation';

// Export default cache instance (legacy - prefer advancedCache)
export { memoryCache as cache } from './memory-cache';

// Export advanced cache instance (recommended for production)
export { advancedCache } from './advanced-memory-cache';

