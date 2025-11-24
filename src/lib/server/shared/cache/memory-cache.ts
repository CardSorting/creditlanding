import { ICache } from './cache.interface';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  accessedAt: number; // For LRU eviction
  size: number; // Estimated size in bytes
}

/**
 * Cache statistics
 */
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  maxSize: number;
  entries: number;
  hitRate: number;
  evictions: number;
}

/**
 * In-memory cache implementation with LRU eviction and statistics
 * Suitable for development and small-scale deployments
 */
export class MemoryCache implements ICache {
  private cache = new Map<string, CacheEntry<unknown>>();
  private defaultTTL = 3600; // 1 hour default
  private maxSize: number; // Maximum cache size in bytes
  private maxEntries: number; // Maximum number of entries
  private stats = {
    hits: 0,
    misses: 0,
    evictions: 0,
  };
  private accessOrder: string[] = []; // For LRU tracking

  constructor(options: {
    maxSize?: number; // Max size in bytes (default: 100MB)
    maxEntries?: number; // Max number of entries (default: 1000)
    defaultTTL?: number; // Default TTL in seconds
  } = {}) {
    this.maxSize = options.maxSize || 100 * 1024 * 1024; // 100MB default
    this.maxEntries = options.maxEntries || 1000;
    this.defaultTTL = options.defaultTTL || 3600;
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    
    if (entry.expiresAt < Date.now()) {
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      this.stats.misses++;
      return null;
    }
    
    // Update access time for LRU
    entry.accessedAt = Date.now();
    this.updateAccessOrder(key);
    this.stats.hits++;
    
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const ttl = ttlSeconds || this.defaultTTL;
    const expiresAt = Date.now() + ttl * 1000;
    
    // Estimate size (rough approximation)
    const size = this.estimateSize(value);
    
    // Check if we need to evict
    await this.evictIfNeeded(size);
    
    const entry: CacheEntry<T> = {
      value,
      expiresAt,
      accessedAt: Date.now(),
      size,
    };
    
    this.cache.set(key, entry);
    this.updateAccessOrder(key);
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
    this.removeFromAccessOrder(key);
  }

  async clear(): Promise<void> {
    this.cache.clear();
    this.accessOrder = [];
    this.stats.hits = 0;
    this.stats.misses = 0;
    this.stats.evictions = 0;
  }

  async has(key: string): Promise<boolean> {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    if (entry.expiresAt < Date.now()) {
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      return false;
    }
    
    return true;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 
      ? (this.stats.hits / totalRequests) * 100 
      : 0;
    
    const currentSize = Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.size, 0);
    
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      size: currentSize,
      maxSize: this.maxSize,
      entries: this.cache.size,
      hitRate: Math.round(hitRate * 100) / 100,
      evictions: this.stats.evictions,
    };
  }

  /**
   * Reset statistics
   */
  resetStats(): void {
    this.stats.hits = 0;
    this.stats.misses = 0;
    this.stats.evictions = 0;
  }

  /**
   * Clean expired entries
   */
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt < now) {
        this.cache.delete(key);
        this.removeFromAccessOrder(key);
        cleaned++;
      }
    }
    
    return cleaned;
  }

  /**
   * Evict entries if needed (LRU strategy)
   */
  private async evictIfNeeded(newEntrySize: number): Promise<void> {
    const currentSize = Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.size, 0);
    
    // Check if we exceed max entries
    while (this.cache.size >= this.maxEntries) {
      this.evictLRU();
    }
    
    // Check if we exceed max size
    while (currentSize + newEntrySize > this.maxSize && this.cache.size > 0) {
      this.evictLRU();
    }
  }

  /**
   * Evict least recently used entry
   */
  private evictLRU(): void {
    if (this.accessOrder.length === 0) {
      // Fallback: evict first entry
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
      return;
    }
    
    // Remove least recently used (first in access order)
    const lruKey = this.accessOrder.shift();
    if (lruKey) {
      this.cache.delete(lruKey);
      this.stats.evictions++;
    }
  }

  /**
   * Update access order for LRU
   */
  private updateAccessOrder(key: string): void {
    this.removeFromAccessOrder(key);
    this.accessOrder.push(key);
  }

  /**
   * Remove key from access order
   */
  private removeFromAccessOrder(key: string): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  /**
   * Estimate size of value in bytes (rough approximation)
   */
  private estimateSize(value: unknown): number {
    if (value === null || value === undefined) return 0;
    
    if (typeof value === 'string') {
      return value.length * 2; // UTF-16 encoding
    }
    
    if (typeof value === 'number') {
      return 8; // 64-bit number
    }
    
    if (typeof value === 'boolean') {
      return 4;
    }
    
    if (Array.isArray(value)) {
      return value.reduce((sum, item) => sum + this.estimateSize(item), 0) + 100; // Array overhead
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value).length * 2 + 100; // Object overhead
    }
    
    return 100; // Default overhead
  }
}

// Singleton instance with default options
export const memoryCache = new MemoryCache();

// Clean expired entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    memoryCache.cleanExpired();
  }, 5 * 60 * 1000);
}
