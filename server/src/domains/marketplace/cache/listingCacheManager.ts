import { advancedCache } from '../../../shared/cache/advanced-memory-cache';
import { CacheKeyBuilder } from '../../../shared/cache/cache.interface';
import { MarketplaceListingWithDesigns, ListingStatus } from '../services/listingTypes';
import { ListingQueryResult, ListingQueryParams } from '../services/listingQueryService';
import logger from '../../../shared/utils/logger';

/**
 * Cached aggregate data for fast access
 */
export interface ListingAggregates {
  totalActiveListings: number;
  totalListings: number;
  averagePrice: number;
  topSellers: Array<{ sellerId: string; totalSales: number }>;
  popularTags: Array<{ tag: string; count: number }>;
  lastUpdated: Date;
}

/**
 * Cache manager specifically for marketplace listings
 * Provides high-level caching operations with smart invalidation
 */
export class ListingCacheManager {
  private static readonly CACHE_PREFIX = 'marketplace:listings:v2';
  private static readonly AGGREGATE_PREFIX = 'marketplace:aggregates';
  private static readonly TRENDING_PREFIX = 'marketplace:trending';
  
  // TTL configurations (in seconds)
  private static readonly TTL = {
    SINGLE_LISTING: 3600,      // 1 hour
    QUERY_RESULT: 300,          // 5 minutes
    AGGREGATE: 600,             // 10 minutes
    TRENDING: 1800,             // 30 minutes
    POPULAR: 7200,              // 2 hours
    SELLER_LISTINGS: 600,       // 10 minutes
  };

  /**
   * Cache a single listing
   */
  static async cacheListing(
    listing: MarketplaceListingWithDesigns,
    ttl: number = this.TTL.SINGLE_LISTING
  ): Promise<void> {
    const key = this.buildListingKey(listing.id);
    await advancedCache.set(key, listing, ttl);
    logger.debug('Listing cached', { listingId: listing.id, ttl });
  }

  /**
   * Get a single listing from cache
   */
  static async getListing(listingId: string): Promise<MarketplaceListingWithDesigns | null> {
    const key = this.buildListingKey(listingId);
    return advancedCache.get<MarketplaceListingWithDesigns>(key);
  }

  /**
   * Cache multiple listings at once (batch operation)
   */
  static async cacheListings(
    listings: MarketplaceListingWithDesigns[],
    ttl: number = this.TTL.SINGLE_LISTING
  ): Promise<void> {
    const entries = listings.map(listing => ({
      key: this.buildListingKey(listing.id),
      value: listing,
      ttl,
    }));
    
    await advancedCache.mset(entries);
    logger.debug('Listings batch cached', { count: listings.length, ttl });
  }

  /**
   * Get multiple listings from cache (batch operation)
   */
  static async getListings(listingIds: string[]): Promise<Map<string, MarketplaceListingWithDesigns>> {
    const keys = listingIds.map(id => this.buildListingKey(id));
    return advancedCache.mget<MarketplaceListingWithDesigns>(keys);
  }

  /**
   * Cache a query result with pagination
   */
  static async cacheQueryResult(
    params: ListingQueryParams,
    result: ListingQueryResult,
    ttl: number = this.TTL.QUERY_RESULT
  ): Promise<void> {
    const key = this.buildQueryKey(params);
    await advancedCache.set(key, result, ttl);
    
    // Also cache individual listings for faster single-listing lookups
    await this.cacheListings(result.listings, this.TTL.SINGLE_LISTING);
    
    logger.debug('Query result cached', { 
      key, 
      listingsCount: result.listings.length, 
      ttl 
    });
  }

  /**
   * Get cached query result
   */
  static async getQueryResult(params: ListingQueryParams): Promise<ListingQueryResult | null> {
    const key = this.buildQueryKey(params);
    return advancedCache.get<ListingQueryResult>(key);
  }

  /**
   * Cache aggregated data
   */
  static async cacheAggregates(
    aggregates: ListingAggregates,
    ttl: number = this.TTL.AGGREGATE
  ): Promise<void> {
    const key = `${this.AGGREGATE_PREFIX}:all`;
    await advancedCache.set(key, aggregates, ttl);
    logger.debug('Aggregates cached', { ttl });
  }

  /**
   * Get cached aggregates
   */
  static async getAggregates(): Promise<ListingAggregates | null> {
    const key = `${this.AGGREGATE_PREFIX}:all`;
    return advancedCache.get<ListingAggregates>(key);
  }

  /**
   * Cache trending listings
   */
  static async cacheTrendingListings(
    listings: MarketplaceListingWithDesigns[],
    ttl: number = this.TTL.TRENDING
  ): Promise<void> {
    const key = `${this.TRENDING_PREFIX}:top`;
    await advancedCache.set(key, listings, ttl);
    
    // Also cache individual listings
    await this.cacheListings(listings, this.TTL.SINGLE_LISTING);
    
    logger.debug('Trending listings cached', { count: listings.length, ttl });
  }

  /**
   * Get cached trending listings
   */
  static async getTrendingListings(): Promise<MarketplaceListingWithDesigns[] | null> {
    const key = `${this.TRENDING_PREFIX}:top`;
    return advancedCache.get<MarketplaceListingWithDesigns[]>(key);
  }

  /**
   * Cache popular listings by category/tag
   */
  static async cachePopularByTag(
    tag: string,
    listings: MarketplaceListingWithDesigns[],
    ttl: number = this.TTL.POPULAR
  ): Promise<void> {
    const key = `${this.CACHE_PREFIX}:popular:tag:${this.normalizeTag(tag)}`;
    await advancedCache.set(key, listings, ttl);
    await this.cacheListings(listings, this.TTL.SINGLE_LISTING);
    logger.debug('Popular listings by tag cached', { tag, count: listings.length, ttl });
  }

  /**
   * Get cached popular listings by tag
   */
  static async getPopularByTag(tag: string): Promise<MarketplaceListingWithDesigns[] | null> {
    const key = `${this.CACHE_PREFIX}:popular:tag:${this.normalizeTag(tag)}`;
    return advancedCache.get<MarketplaceListingWithDesigns[]>(key);
  }

  /**
   * Cache seller's listings
   */
  static async cacheSellerListings(
    sellerId: string,
    listings: MarketplaceListingWithDesigns[],
    ttl: number = this.TTL.SELLER_LISTINGS
  ): Promise<void> {
    const key = `${this.CACHE_PREFIX}:seller:${sellerId}`;
    await advancedCache.set(key, listings, ttl);
    await this.cacheListings(listings, this.TTL.SINGLE_LISTING);
    logger.debug('Seller listings cached', { sellerId, count: listings.length, ttl });
  }

  /**
   * Get cached seller's listings
   */
  static async getSellerListings(sellerId: string): Promise<MarketplaceListingWithDesigns[] | null> {
    const key = `${this.CACHE_PREFIX}:seller:${sellerId}`;
    return advancedCache.get<MarketplaceListingWithDesigns[]>(key);
  }

  /**
   * Invalidate a single listing cache
   */
  static async invalidateListing(listingId: string): Promise<void> {
    const key = this.buildListingKey(listingId);
    await advancedCache.delete(key);
    logger.debug('Listing cache invalidated', { listingId });
  }

  /**
   * Invalidate all query caches
   * Use this sparingly - prefer targeted invalidation
   */
  static async invalidateAllQueries(): Promise<void> {
    // Note: This is a simplified implementation
    // In production, you'd want a key registry to track all query keys
    logger.warn('Invalidate all queries called - consider using targeted invalidation');
    
    // Invalidate common aggregates and trending data
    await advancedCache.delete(`${this.AGGREGATE_PREFIX}:all`);
    await advancedCache.delete(`${this.TRENDING_PREFIX}:top`);
  }

  /**
   * Invalidate seller's listings cache
   */
  static async invalidateSellerListings(sellerId: string): Promise<void> {
    const key = `${this.CACHE_PREFIX}:seller:${sellerId}`;
    await advancedCache.delete(key);
    logger.debug('Seller listings cache invalidated', { sellerId });
  }

  /**
   * Invalidate caches related to a listing update
   * Smart invalidation based on what changed
   */
  static async invalidateRelatedCaches(
    listingId: string,
    changes?: {
      status?: ListingStatus;
      sellerId?: string;
      tags?: string[];
    }
  ): Promise<void> {
    // Always invalidate the specific listing
    await this.invalidateListing(listingId);
    
    // Invalidate seller's listings if it was updated
    if (changes?.sellerId) {
      await this.invalidateSellerListings(changes.sellerId);
    }
    
    // Invalidate tag-based caches if tags were changed
    if (changes?.tags && changes.tags.length > 0) {
      await Promise.all(
        changes.tags.map(tag => 
          advancedCache.delete(`${this.CACHE_PREFIX}:popular:tag:${this.normalizeTag(tag)}`)
        )
      );
    }
    
    // Invalidate aggregates if status changed
    if (changes?.status) {
      await advancedCache.delete(`${this.AGGREGATE_PREFIX}:all`);
      await advancedCache.delete(`${this.TRENDING_PREFIX}:top`);
    }
    
    logger.debug('Related caches invalidated', { listingId, changes });
  }

  /**
   * Pre-warm cache with popular/frequent queries
   */
  static async warmCache(
    loader: {
      getTrending?: () => Promise<MarketplaceListingWithDesigns[]>;
      getPopularTags?: () => Promise<Array<{ tag: string; listings: MarketplaceListingWithDesigns[] }>>;
      getAggregates?: () => Promise<ListingAggregates>;
    }
  ): Promise<void> {
    logger.info('Starting listing cache warming');
    
    const tasks: Promise<void>[] = [];
    
    // Warm trending listings
    if (loader.getTrending) {
      tasks.push(
        loader.getTrending().then(listings => 
          this.cacheTrendingListings(listings)
        ).catch(err => {
          logger.error('Failed to warm trending cache', { error: err.message });
        })
      );
    }
    
    // Warm popular tags
    if (loader.getPopularTags) {
      tasks.push(
        loader.getPopularTags().then(tagData => 
          Promise.all(
            tagData.map(({ tag, listings }) => 
              this.cachePopularByTag(tag, listings)
            )
          ).then(() => {})
        ).catch(err => {
          logger.error('Failed to warm popular tags cache', { error: err.message });
        })
      );
    }
    
    // Warm aggregates
    if (loader.getAggregates) {
      tasks.push(
        loader.getAggregates().then(aggregates => 
          this.cacheAggregates(aggregates)
        ).catch(err => {
          logger.error('Failed to warm aggregates cache', { error: err.message });
        })
      );
    }
    
    await Promise.allSettled(tasks);
    logger.info('Listing cache warming completed', { tasksCount: tasks.length });
  }

  /**
   * Build cache key for a single listing
   */
  private static buildListingKey(listingId: string): string {
    return CacheKeyBuilder
      .create()
      .domain(this.CACHE_PREFIX)
      .resource('listing')
      .id(listingId)
      .build();
  }

  /**
   * Build cache key for a query
   */
  private static buildQueryKey(params: ListingQueryParams): string {
    // Create a stable, deterministic key from query parameters
    const keyParts = {
      status: params.status,
      sellerId: params.sellerId,
      listingId: params.listingId,
      search: params.search?.toLowerCase().trim(),
      tags: params.tags?.sort().join(','),
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      includeInactive: params.includeInactive,
      buyerId: params.buyerId,
      sortBy: params.sortBy,
      sortOrder: params.sortOrder,
      limit: params.limit,
      offset: params.offset,
      cursor: params.cursor,
    };

    // Create a hash-like stable key
    const paramsStr = JSON.stringify(keyParts);
    
    return CacheKeyBuilder
      .create()
      .domain(this.CACHE_PREFIX)
      .resource('query')
      .id(paramsStr)
      .build();
  }

  /**
   * Normalize tag name for consistent cache keys
   */
  private static normalizeTag(tag: string): string {
    return tag.toLowerCase().trim().replace(/\s+/g, '-');
  }

  /**
   * Get cache statistics
   */
  static getCacheStats() {
    return advancedCache.getStats();
  }
}

