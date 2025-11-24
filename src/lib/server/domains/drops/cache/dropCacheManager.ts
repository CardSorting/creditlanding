/**
 * Drop Cache Manager
 * Provides caching for drop-related data using the advanced memory cache
 * Reuses marketplace cache infrastructure for consistency
 */

import { advancedCache } from '../../../shared/cache/advanced-memory-cache';
import logger from '../../../shared/utils/logger';
import type { DropListing } from '../types';

/**
 * Cached drop data types
 */
export interface CachedDropListing extends DropListing {
  dropInfo?: any; // DropInfo from DropService
}

export interface CachedCollectionAnalytics {
  totalTokens: number;
  totalOwners: number;
  floorPrice: number | null;
  averagePrice: number | null;
  totalVolume: number;
  salesCount: number;
  rarityDistribution: Record<string, number>;
  traitDistribution: Record<string, Record<string, number>>;
}

export interface CachedRarityScore {
  tokenId: string;
  tokenNumber: number;
  rarityScore: number;
  traitRarity: Record<string, number>;
  overallRank: number;
}

/**
 * Cache manager for drop system
 * Provides high-level caching operations with smart invalidation
 */
export class DropCacheManager {
  private static readonly CACHE_PREFIX = 'drops:v1';
  
  // TTL configurations (in seconds)
  private static readonly TTL = {
    DROP_LISTING: 3600,           // 1 hour (changes infrequently)
    RARITY_SCORE: 86400,           // 24 hours (pre-computed, changes rarely)
    COLLECTION_ANALYTICS: 600,     // 10 minutes (aggregated data)
    ACTIVITY_FEED: 300,             // 5 minutes (recent activity)
    USER_COLLECTION: 300,           // 5 minutes (user-specific)
    QUERY_RESULT: 300,              // 5 minutes (query results)
    UPCOMING_DROPS: 600,            // 10 minutes (upcoming drops)
    LIVE_DROPS: 300,                // 5 minutes (live drops)
  };

  // ============================================
  // Drop Listings
  // ============================================

  /**
   * Cache a single drop listing
   */
  static async cacheDrop(
    drop: CachedDropListing,
    ttl: number = this.TTL.DROP_LISTING
  ): Promise<void> {
    const key = this.buildDropKey(drop.id);
    await advancedCache.set(key, drop, ttl);
    logger.debug('Drop cached', { dropId: drop.id, ttl });
  }

  /**
   * Get a single drop from cache
   */
  static async getDrop(dropId: string): Promise<CachedDropListing | null> {
    const key = this.buildDropKey(dropId);
    return advancedCache.get<CachedDropListing>(key);
  }

  /**
   * Cache multiple drops at once (batch operation)
   */
  static async cacheDrops(
    drops: CachedDropListing[],
    ttl: number = this.TTL.DROP_LISTING
  ): Promise<void> {
    const entries = drops.map(drop => ({
      key: this.buildDropKey(drop.id),
      value: drop,
      ttl,
    }));
    
    await advancedCache.mset(entries);
    logger.debug('Drops batch cached', { count: drops.length, ttl });
  }

  /**
   * Get multiple drops from cache (batch operation)
   */
  static async getDrops(dropIds: string[]): Promise<Map<string, CachedDropListing>> {
    const keys = dropIds.map(id => this.buildDropKey(id));
    return advancedCache.mget<CachedDropListing>(keys);
  }

  /**
   * Invalidate drop cache
   */
  static async invalidateDrop(dropId: string): Promise<void> {
    const key = this.buildDropKey(dropId);
    await advancedCache.delete(key);
    logger.debug('Drop cache invalidated', { dropId });
  }

  // ============================================
  // Rarity Scores
  // ============================================

  /**
   * Cache rarity score
   */
  static async cacheRarityScore(
    tokenId: string,
    score: CachedRarityScore,
    ttl: number = this.TTL.RARITY_SCORE
  ): Promise<void> {
    const key = this.buildRarityKey(tokenId);
    await advancedCache.set(key, score, ttl);
    logger.debug('Rarity score cached', { tokenId, ttl });
  }

  /**
   * Get rarity score from cache
   */
  static async getRarityScore(tokenId: string): Promise<CachedRarityScore | null> {
    const key = this.buildRarityKey(tokenId);
    return advancedCache.get<CachedRarityScore>(key);
  }

  /**
   * Invalidate rarity score cache
   */
  static async invalidateRarityScore(tokenId: string): Promise<void> {
    const key = this.buildRarityKey(tokenId);
    await advancedCache.delete(key);
    logger.debug('Rarity score cache invalidated', { tokenId });
  }

  /**
   * Invalidate all rarity scores for a listing
   */
  static async invalidateListingRarityScores(listingId: string): Promise<void> {
    // Note: This is a simplified version
    // In production, you might want to track which tokens belong to which listing
    // For now, we'll rely on TTL expiration
    logger.debug('Listing rarity scores cache invalidated (will expire via TTL)', { listingId });
  }

  // ============================================
  // Collection Analytics
  // ============================================

  /**
   * Cache collection analytics
   */
  static async cacheCollectionAnalytics(
    listingId: string,
    analytics: CachedCollectionAnalytics,
    ttl: number = this.TTL.COLLECTION_ANALYTICS
  ): Promise<void> {
    const key = this.buildAnalyticsKey(listingId);
    await advancedCache.set(key, analytics, ttl);
    logger.debug('Collection analytics cached', { listingId, ttl });
  }

  /**
   * Get collection analytics from cache
   */
  static async getCollectionAnalytics(listingId: string): Promise<CachedCollectionAnalytics | null> {
    const key = this.buildAnalyticsKey(listingId);
    return advancedCache.get<CachedCollectionAnalytics>(key);
  }

  /**
   * Invalidate collection analytics cache
   */
  static async invalidateCollectionAnalytics(listingId: string): Promise<void> {
    const key = this.buildAnalyticsKey(listingId);
    await advancedCache.delete(key);
    logger.debug('Collection analytics cache invalidated', { listingId });
  }

  // ============================================
  // Query Results
  // ============================================

  /**
   * Cache query result (upcoming, live, seller drops, etc.)
   */
  static async cacheQueryResult(
    queryType: string,
    params: Record<string, any>,
    result: any,
    ttl: number = this.TTL.QUERY_RESULT
  ): Promise<void> {
    const key = this.buildQueryKey(queryType, params);
    await advancedCache.set(key, result, ttl);
    logger.debug('Query result cached', { queryType, ttl });
  }

  /**
   * Get query result from cache
   */
  static async getQueryResult(
    queryType: string,
    params: Record<string, any>
  ): Promise<any | null> {
    const key = this.buildQueryKey(queryType, params);
    return advancedCache.get(key);
  }

  // ============================================
  // Cache Key Builders
  // ============================================

  private static buildDropKey(dropId: string): string {
    return `${this.CACHE_PREFIX}:drop:${dropId}`;
  }

  private static buildRarityKey(tokenId: string): string {
    return `${this.CACHE_PREFIX}:rarity:${tokenId}`;
  }

  private static buildAnalyticsKey(listingId: string): string {
    return `${this.CACHE_PREFIX}:analytics:${listingId}`;
  }

  private static buildQueryKey(queryType: string, params: Record<string, any>): string {
    const paramString = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(':');
    return `${this.CACHE_PREFIX}:query:${queryType}:${paramString}`;
  }

  // ============================================
  // Cache Warming
  // ============================================

  /**
   * Warm cache for upcoming drops
   */
  static async warmUpcomingDrops(drops: CachedDropListing[]): Promise<void> {
    await this.cacheDrops(drops, this.TTL.UPCOMING_DROPS);
    logger.info('Upcoming drops cache warmed', { count: drops.length });
  }

  /**
   * Warm cache for live drops
   */
  static async warmLiveDrops(drops: CachedDropListing[]): Promise<void> {
    await this.cacheDrops(drops, this.TTL.LIVE_DROPS);
    logger.info('Live drops cache warmed', { count: drops.length });
  }

  /**
   * Warm cache for popular rarity scores
   */
  static async warmRarityScores(
    scores: Array<{ tokenId: string; score: CachedRarityScore }>
  ): Promise<void> {
    const entries = scores.map(({ tokenId, score }) => ({
      key: this.buildRarityKey(tokenId),
      value: score,
      ttl: this.TTL.RARITY_SCORE,
    }));
    
    await advancedCache.mset(entries);
    logger.info('Rarity scores cache warmed', { count: scores.length });
  }
}

