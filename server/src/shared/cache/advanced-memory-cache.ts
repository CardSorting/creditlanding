import { ICache } from './cache.interface';
import logger from '../utils/logger';

/**
 * Cache entry with metadata
 */
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  createdAt: number;
  accessedAt: number;
  accessCount: number;
  size: number;
  compressed: boolean;
  hot: boolean; // Frequently accessed
}

/**
 * Cache layer enumeration
 */
enum CacheLayer {
  HOT = 'hot',    // Frequently accessed, kept in memory
  WARM = 'warm',  // Less frequently accessed
}

/**
 * Cache statistics with detailed metrics
 */
export interface AdvancedCacheStats {
  hits: number;
  misses: number;
  hotHits: number;
  warmHits: number;
  size: number;
  maxSize: number;
  entries: number;
  hotEntries: number;
  warmEntries: number;
  hitRate: number;
  evictions: number;
  compressions: number;
  avgAccessTime: number;
  memoryPressure: number; // 0-100 percentage
}

/**
 * Cache configuration options
 */
export interface AdvancedCacheOptions {
  maxSize?: number;          // Max total size in bytes
  maxEntries?: number;       // Max number of entries
  hotCacheSize?: number;     // Size allocated to hot cache
  hotCacheEntries?: number;  // Max entries in hot cache
  defaultTTL?: number;       // Default TTL in seconds
  compressionThreshold?: number; // Compress entries larger than this (bytes)
  enableCompression?: boolean;
  enableBloomFilter?: boolean;
  adaptiveTTL?: boolean;     // Adjust TTL based on access patterns
  earlyExpirationJitter?: number; // Random jitter (0-1) to prevent thundering herd
}

/**
 * Advanced multi-layer in-memory cache with compression and adaptive strategies
 * Optimized for high-scale marketplace listing queries
 */
export class AdvancedMemoryCache implements ICache {
  private hotCache = new Map<string, CacheEntry<unknown>>();
  private warmCache = new Map<string, CacheEntry<unknown>>();
  private bloomFilter?: Set<string>; // Lightweight existence check
  
  private readonly maxSize: number;
  private readonly maxEntries: number;
  private readonly hotCacheSize: number;
  private readonly hotCacheEntries: number;
  private readonly defaultTTL: number;
  private readonly compressionThreshold: number;
  private readonly enableCompression: boolean;
  private readonly enableBloomFilter: boolean;
  private readonly adaptiveTTL: boolean;
  private readonly earlyExpirationJitter: number;
  
  private stats = {
    hits: 0,
    misses: 0,
    hotHits: 0,
    warmHits: 0,
    evictions: 0,
    compressions: 0,
    accessTimes: [] as number[],
  };
  
  private hotAccessOrder: string[] = [];
  private warmAccessOrder: string[] = [];

  constructor(options: AdvancedCacheOptions = {}) {
    this.maxSize = options.maxSize || 500 * 1024 * 1024; // 500MB default
    this.maxEntries = options.maxEntries || 10000;
    this.hotCacheSize = options.hotCacheSize || this.maxSize * 0.3; // 30% to hot cache
    this.hotCacheEntries = options.hotCacheEntries || this.maxEntries * 0.2; // 20% entries to hot
    this.defaultTTL = options.defaultTTL || 3600;
    this.compressionThreshold = options.compressionThreshold || 10 * 1024; // 10KB
    this.enableCompression = options.enableCompression !== false;
    this.enableBloomFilter = options.enableBloomFilter !== false;
    this.adaptiveTTL = options.adaptiveTTL !== false;
    this.earlyExpirationJitter = options.earlyExpirationJitter || 0.1; // 10% jitter
    
    if (this.enableBloomFilter) {
      this.bloomFilter = new Set<string>();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    const startTime = performance.now();
    
    // Quick bloom filter check
    if (this.enableBloomFilter && this.bloomFilter && !this.bloomFilter.has(key)) {
      this.stats.misses++;
      this.recordAccessTime(performance.now() - startTime);
      return null;
    }
    
    // Check hot cache first
    let entry = this.hotCache.get(key);
    let layer = CacheLayer.HOT;
    
    if (!entry) {
      // Check warm cache
      entry = this.warmCache.get(key);
      layer = CacheLayer.WARM;
    }
    
    if (!entry) {
      this.stats.misses++;
      this.recordAccessTime(performance.now() - startTime);
      return null;
    }
    
    // Check expiration
    if (this.isExpired(entry)) {
      await this.delete(key);
      this.stats.misses++;
      this.recordAccessTime(performance.now() - startTime);
      return null;
    }
    
    // Update access metadata
    entry.accessedAt = Date.now();
    entry.accessCount++;
    
    // Record hit
    this.stats.hits++;
    if (layer === CacheLayer.HOT) {
      this.stats.hotHits++;
      this.updateAccessOrder(this.hotAccessOrder, key);
    } else {
      this.stats.warmHits++;
      this.updateAccessOrder(this.warmAccessOrder, key);
      
      // Promote to hot cache if frequently accessed
      if (this.shouldPromoteToHot(entry)) {
        await this.promoteToHot(key, entry);
      }
    }
    
    this.recordAccessTime(performance.now() - startTime);
    
    // Decompress if needed
    const value = entry.compressed ? this.decompress(entry.value) : entry.value;
    return value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const ttl = this.adaptiveTTL 
      ? this.calculateAdaptiveTTL(key, ttlSeconds || this.defaultTTL)
      : (ttlSeconds || this.defaultTTL);
    
    // Add jitter to prevent thundering herd
    const jitter = Math.random() * this.earlyExpirationJitter * ttl;
    const expiresAt = Date.now() + (ttl - jitter) * 1000;
    
    // Check if we should compress
    const rawSize = this.estimateSize(value);
    const shouldCompress = this.enableCompression && rawSize > this.compressionThreshold;
    
    const finalValue = shouldCompress ? this.compress(value) : value;
    const finalSize = shouldCompress ? this.estimateSize(finalValue) : rawSize;
    
    if (shouldCompress) {
      this.stats.compressions++;
    }
    
    // Evict if needed
    await this.evictIfNeeded(finalSize);
    
    const entry: CacheEntry<T> = {
      value: finalValue as T,
      expiresAt,
      createdAt: Date.now(),
      accessedAt: Date.now(),
      accessCount: 0,
      size: finalSize,
      compressed: shouldCompress,
      hot: false,
    };
    
    // Add to warm cache by default
    this.warmCache.set(key, entry);
    this.updateAccessOrder(this.warmAccessOrder, key);
    
    // Add to bloom filter
    if (this.enableBloomFilter && this.bloomFilter) {
      this.bloomFilter.add(key);
    }
  }

  async delete(key: string): Promise<void> {
    this.hotCache.delete(key);
    this.warmCache.delete(key);
    
    this.removeFromAccessOrder(this.hotAccessOrder, key);
    this.removeFromAccessOrder(this.warmAccessOrder, key);
    
    if (this.enableBloomFilter && this.bloomFilter) {
      this.bloomFilter.delete(key);
    }
  }

  async clear(): Promise<void> {
    this.hotCache.clear();
    this.warmCache.clear();
    this.hotAccessOrder = [];
    this.warmAccessOrder = [];
    
    if (this.enableBloomFilter && this.bloomFilter) {
      this.bloomFilter.clear();
    }
    
    this.resetStats();
  }

  async has(key: string): Promise<boolean> {
    // Quick bloom filter check
    if (this.enableBloomFilter && this.bloomFilter && !this.bloomFilter.has(key)) {
      return false;
    }
    
    const entry = this.hotCache.get(key) || this.warmCache.get(key);
    if (!entry) return false;
    
    if (this.isExpired(entry)) {
      await this.delete(key);
      return false;
    }
    
    return true;
  }

  /**
   * Batch get operation for efficiency
   */
  async mget<T>(keys: string[]): Promise<Map<string, T>> {
    const result = new Map<string, T>();
    
    await Promise.all(
      keys.map(async (key) => {
        const value = await this.get<T>(key);
        if (value !== null) {
          result.set(key, value);
        }
      })
    );
    
    return result;
  }

  /**
   * Batch set operation for efficiency
   */
  async mset<T>(entries: Array<{ key: string; value: T; ttl?: number }>): Promise<void> {
    await Promise.all(
      entries.map(({ key, value, ttl }) => this.set(key, value, ttl))
    );
  }

  /**
   * Get comprehensive cache statistics
   */
  getStats(): AdvancedCacheStats {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? (this.stats.hits / totalRequests) * 100 : 0;
    
    const hotSize = Array.from(this.hotCache.values())
      .reduce((sum, entry) => sum + entry.size, 0);
    const warmSize = Array.from(this.warmCache.values())
      .reduce((sum, entry) => sum + entry.size, 0);
    const totalSize = hotSize + warmSize;
    
    const avgAccessTime = this.stats.accessTimes.length > 0
      ? this.stats.accessTimes.reduce((a, b) => a + b, 0) / this.stats.accessTimes.length
      : 0;
    
    const memoryPressure = (totalSize / this.maxSize) * 100;
    
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      hotHits: this.stats.hotHits,
      warmHits: this.stats.warmHits,
      size: totalSize,
      maxSize: this.maxSize,
      entries: this.hotCache.size + this.warmCache.size,
      hotEntries: this.hotCache.size,
      warmEntries: this.warmCache.size,
      hitRate: Math.round(hitRate * 100) / 100,
      evictions: this.stats.evictions,
      compressions: this.stats.compressions,
      avgAccessTime: Math.round(avgAccessTime * 100) / 100,
      memoryPressure: Math.round(memoryPressure * 100) / 100,
    };
  }

  /**
   * Clean expired entries
   */
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.hotCache.entries()) {
      if (entry.expiresAt < now) {
        this.hotCache.delete(key);
        this.removeFromAccessOrder(this.hotAccessOrder, key);
        cleaned++;
      }
    }
    
    for (const [key, entry] of this.warmCache.entries()) {
      if (entry.expiresAt < now) {
        this.warmCache.delete(key);
        this.removeFromAccessOrder(this.warmAccessOrder, key);
        cleaned++;
      }
    }
    
    return cleaned;
  }

  /**
   * Reset statistics
   */
  resetStats(): void {
    this.stats.hits = 0;
    this.stats.misses = 0;
    this.stats.hotHits = 0;
    this.stats.warmHits = 0;
    this.stats.evictions = 0;
    this.stats.compressions = 0;
    this.stats.accessTimes = [];
  }

  /**
   * Check if entry is expired
   */
  private isExpired(entry: CacheEntry<unknown>): boolean {
    return entry.expiresAt < Date.now();
  }

  /**
   * Check if entry should be promoted to hot cache
   */
  private shouldPromoteToHot(entry: CacheEntry<unknown>): boolean {
    // Promote if accessed more than 5 times
    return entry.accessCount > 5;
  }

  /**
   * Promote entry from warm to hot cache
   */
  private async promoteToHot(key: string, entry: CacheEntry<unknown>): Promise<void> {
    // Check if hot cache has space
    const hotSize = Array.from(this.hotCache.values())
      .reduce((sum, e) => sum + e.size, 0);
    
    if (this.hotCache.size >= this.hotCacheEntries || hotSize + entry.size > this.hotCacheSize) {
      // Evict from hot cache first
      await this.evictFromLayer(CacheLayer.HOT, entry.size);
    }
    
    // Move to hot cache
    this.warmCache.delete(key);
    this.removeFromAccessOrder(this.warmAccessOrder, key);
    
    entry.hot = true;
    this.hotCache.set(key, entry);
    this.updateAccessOrder(this.hotAccessOrder, key);
  }

  /**
   * Evict entries if needed
   */
  private async evictIfNeeded(newEntrySize: number): Promise<void> {
    const hotSize = Array.from(this.hotCache.values())
      .reduce((sum, e) => sum + e.size, 0);
    const warmSize = Array.from(this.warmCache.values())
      .reduce((sum, e) => sum + e.size, 0);
    const totalSize = hotSize + warmSize;
    const totalEntries = this.hotCache.size + this.warmCache.size;
    
    // Evict by entry count
    while (totalEntries >= this.maxEntries) {
      await this.evictFromLayer(CacheLayer.WARM, 0);
    }
    
    // Evict by size
    while (totalSize + newEntrySize > this.maxSize && (this.hotCache.size + this.warmCache.size) > 0) {
      await this.evictFromLayer(CacheLayer.WARM, newEntrySize);
    }
  }

  /**
   * Evict from specific layer
   */
  private async evictFromLayer(layer: CacheLayer, neededSize: number): Promise<void> {
    const cache = layer === CacheLayer.HOT ? this.hotCache : this.warmCache;
    const accessOrder = layer === CacheLayer.HOT ? this.hotAccessOrder : this.warmAccessOrder;
    
    if (accessOrder.length === 0) {
      // Fallback: evict first entry
      const firstKey = cache.keys().next().value;
      if (firstKey) {
        await this.delete(firstKey);
        this.stats.evictions++;
      }
      return;
    }
    
    // Evict least recently used
    const lruKey = accessOrder.shift();
    if (lruKey) {
      await this.delete(lruKey);
      this.stats.evictions++;
    }
  }

  /**
   * Calculate adaptive TTL based on access patterns
   */
  private calculateAdaptiveTTL(key: string, baseTTL: number): number {
    const entry = this.hotCache.get(key) || this.warmCache.get(key);
    
    if (!entry) {
      return baseTTL;
    }
    
    // Increase TTL for frequently accessed items
    const accessMultiplier = Math.min(entry.accessCount / 10, 2); // Max 2x
    return baseTTL * (1 + accessMultiplier);
  }

  /**
   * Update access order for LRU
   */
  private updateAccessOrder(order: string[], key: string): void {
    this.removeFromAccessOrder(order, key);
    order.push(key);
  }

  /**
   * Remove key from access order
   */
  private removeFromAccessOrder(order: string[], key: string): void {
    const index = order.indexOf(key);
    if (index > -1) {
      order.splice(index, 1);
    }
  }

  /**
   * Record access time for metrics
   */
  private recordAccessTime(timeMs: number): void {
    this.stats.accessTimes.push(timeMs);
    
    // Keep only last 1000 access times
    if (this.stats.accessTimes.length > 1000) {
      this.stats.accessTimes.shift();
    }
  }

  /**
   * Compress value (simple JSON stringify for now)
   * In production, use zlib or similar
   */
  private compress<T>(value: T): string {
    return JSON.stringify(value);
  }

  /**
   * Decompress value
   */
  private decompress<T>(compressed: unknown): T {
    if (typeof compressed === 'string') {
      return JSON.parse(compressed);
    }
    return compressed as T;
  }

  /**
   * Estimate size of value in bytes
   */
  private estimateSize(value: unknown): number {
    if (value === null || value === undefined) return 0;
    
    if (typeof value === 'string') {
      return value.length * 2;
    }
    
    if (typeof value === 'number') {
      return 8;
    }
    
    if (typeof value === 'boolean') {
      return 4;
    }
    
    if (Array.isArray(value)) {
      return value.reduce((sum, item) => sum + this.estimateSize(item), 0) + 100;
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value).length * 2 + 100;
    }
    
    return 100;
  }
}

// Singleton instance with optimized settings for marketplace
export const advancedCache = new AdvancedMemoryCache({
  maxSize: 500 * 1024 * 1024, // 500MB
  maxEntries: 10000,
  hotCacheSize: 150 * 1024 * 1024, // 150MB for hot cache
  hotCacheEntries: 2000,
  defaultTTL: 3600,
  compressionThreshold: 10 * 1024, // 10KB
  enableCompression: true,
  enableBloomFilter: true,
  adaptiveTTL: true,
  earlyExpirationJitter: 0.1,
});

// Clean expired entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const cleaned = advancedCache.cleanExpired();
    if (cleaned > 0) {
      logger.debug('Advanced cache cleanup', { cleaned });
    }
  }, 5 * 60 * 1000);
}

