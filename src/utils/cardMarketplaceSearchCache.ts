/**
 * Card Marketplace Search Cache
 * 
 * Search result caching utility for card marketplace.
 * Separate from avatar marketplace caching.
 */

interface CachedResult<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheOptions {
  maxSize?: number;
  ttl?: number; // Time to live in milliseconds
}

class CardMarketplaceSearchCache<T> {
  private cache: Map<string, CachedResult<T>>;
  private maxSize: number;
  private ttl: number;

  constructor(options: CacheOptions = {}) {
    this.cache = new Map();
    this.maxSize = options.maxSize || 50;
    this.ttl = options.ttl || 5 * 60 * 1000; // 5 minutes default
  }

  /**
   * Generate cache key from search parameters
   */
  private generateKey(params: Record<string, any>): string {
    const normalized = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}:${value.sort().join(',')}`;
        }
        return `${key}:${value}`;
      })
      .join('|');
    return normalized;
  }

  /**
   * Get cached result if valid
   */
  get(params: Record<string, any>): T | null {
    const key = this.generateKey(params);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // Check if expired
    if (Date.now() > cached.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // Move to end (LRU)
    this.cache.delete(key);
    this.cache.set(key, cached);

    return cached.data;
  }

  /**
   * Set cached result
   */
  set(params: Record<string, any>, data: T): void {
    const key = this.generateKey(params);

    // Remove if exists
    this.cache.delete(key);

    // Evict oldest if at capacity
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + this.ttl,
    });
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clear expired entries
   */
  clearExpired(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now > value.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get cache stats
   */
  getStats(): { size: number; maxSize: number; hitRate?: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
    };
  }
}

// Export singleton instance for card marketplace
export const cardMarketplaceSearchCache = new CardMarketplaceSearchCache<any[]>({
  maxSize: 50,
  ttl: 5 * 60 * 1000, // 5 minutes
});

// Legacy export for backward compatibility
export const marketplaceSearchCache = cardMarketplaceSearchCache;

