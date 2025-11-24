/**
 * Cache strategies and utilities
 * Provides domain-specific caching patterns
 */

import { cache, CacheKeyBuilder } from './index';
import { ICache } from './cache.interface';

/**
 * Cache strategy configuration
 */
export interface CacheStrategy {
  ttl: number; // Time to live in seconds
  keyPrefix: string;
  invalidateOnEvents?: string[]; // Domain events that invalidate this cache
}

/**
 * Domain-specific cache strategies
 */
export const CACHE_STRATEGIES: Record<string, CacheStrategy> = {
  marketplace: {
    ttl: 3600, // 1 hour
    keyPrefix: 'marketplace',
    invalidateOnEvents: ['marketplace.listing.created', 'marketplace.listing.updated'],
  },
  designs: {
    ttl: 1800, // 30 minutes
    keyPrefix: 'designs',
    invalidateOnEvents: ['designs.design.created', 'designs.design.updated'],
  },
  creators: {
    ttl: 7200, // 2 hours
    keyPrefix: 'creators',
    invalidateOnEvents: ['creators.creator.updated'],
  },
  knowledgeBase: {
    ttl: 3600, // 1 hour
    keyPrefix: 'knowledge-base',
    invalidateOnEvents: ['knowledge-base.article.updated'],
  },
};

/**
 * Cache helper with strategy support
 */
export class CacheHelper {
  constructor(private cacheInstance: ICache = cache) {}

  /**
   * Get with domain strategy
   */
  async getWithStrategy<T>(
    domain: string,
    resource: string,
    id: string
  ): Promise<T | null> {
    const strategy = CACHE_STRATEGIES[domain];
    const key = CacheKeyBuilder
      .create()
      .domain(strategy?.keyPrefix || domain)
      .resource(resource)
      .id(id)
      .build();

    return this.cacheInstance.get<T>(key);
  }

  /**
   * Set with domain strategy
   */
  async setWithStrategy<T>(
    domain: string,
    resource: string,
    id: string,
    value: T
  ): Promise<void> {
    const strategy = CACHE_STRATEGIES[domain];
    const ttl = strategy?.ttl || 3600; // Default 1 hour

    const key = CacheKeyBuilder
      .create()
      .domain(strategy?.keyPrefix || domain)
      .resource(resource)
      .id(id)
      .build();

    await this.cacheInstance.set(key, value, ttl);
  }

  /**
   * Invalidate domain cache
   */
  async invalidateDomain(domain: string, resource?: string): Promise<void> {
    const strategy = CACHE_STRATEGIES[domain];
    const prefix = strategy?.keyPrefix || domain;
    
    // Note: Memory cache doesn't support pattern deletion
    // This would need to be implemented with a key registry
    // For now, this is a placeholder for future implementation
  }

  /**
   * Clear all cache
   */
  async clearAll(): Promise<void> {
    await this.cacheInstance.clear();
  }
}

// Export singleton instance
export const cacheHelper = new CacheHelper();

