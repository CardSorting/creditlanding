/**
 * Marketplace Cache Module
 * 
 * Advanced in-memory caching infrastructure for marketplace listings
 * Designed for high-scale performance without Redis dependency
 * 
 * Features:
 * - Multi-layer cache (hot/warm) with LRU eviction
 * - Automatic compression for large objects
 * - Bloom filters for quick existence checks
 * - Adaptive TTL based on access patterns
 * - Cache warming strategies
 * - Comprehensive metrics and monitoring
 * - Aggregate and precomputed caching
 * 
 * Quick Start:
 * ```typescript
 * import { initializeCache, shutdownCache } from './cache';
 * 
 * // On server startup
 * const result = await initializeCache();
 * 
 * // On server shutdown
 * shutdownCache(result.timers);
 * ```
 */

export * from './listingCacheManager';
export * from './cacheWarmingStrategies';
export * from './cacheMetrics';
export * from './aggregateCacheService';
export * from './initializeCache';

// Re-export advanced cache
export { advancedCache } from '../../../shared/cache/advanced-memory-cache';

