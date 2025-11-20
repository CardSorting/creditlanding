import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { ListingCacheManager, ListingAggregates } from './listingCacheManager';
import { MarketplaceListingWithDesigns } from '../services/listingTypes';
import { SearchQueryTrackingService } from '../services/searchQueryTrackingService';
import logger from '../../../shared/utils/logger';

/**
 * Precomputed listing statistics
 */
export interface PrecomputedListingStats {
  listingId: string;
  viewCount: number;
  purchaseCount: number;
  averageRating?: number;
  trendingScore: number;
  lastUpdated: Date;
}

/**
 * Search suggestions cache
 */
export interface SearchSuggestion {
  query: string;
  count: number;
  category?: string;
}

/**
 * Aggregate and precomputed cache service
 * Manages expensive aggregate queries and precomputed statistics
 */
export class AggregateCacheService {
  // TTL constants (used by cache manager)
  // private static readonly STATS_TTL = 1800; // 30 minutes
  // private static readonly SUGGESTIONS_TTL = 3600; // 1 hour

  /**
   * Get or compute marketplace aggregates
   */
  static async getMarketplaceAggregates(
    forceRefresh: boolean = false
  ): Promise<ListingAggregates> {
    // Try cache first
    if (!forceRefresh) {
      const cached = await ListingCacheManager.getAggregates();
      if (cached) {
        logger.debug('Marketplace aggregates cache hit');
        return cached;
      }
    }

    // Compute aggregates
    logger.info('Computing marketplace aggregates');
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const query = `
        WITH listing_stats AS (
          SELECT
            COUNT(*) FILTER (WHERE status = 'active') as active_count,
            COUNT(*) as total_count,
            AVG(price_credits) FILTER (WHERE status = 'active') as avg_price
          FROM marketplace_listings
          WHERE deleted_at IS NULL
        ),
        top_sellers AS (
          SELECT
            seller_id,
            SUM(total_sales) as total_sales
          FROM marketplace_listings
          WHERE deleted_at IS NULL
            AND status = 'active'
          GROUP BY seller_id
          ORDER BY total_sales DESC
          LIMIT 10
        ),
        popular_tags AS (
          SELECT
            t.name,
            t.usage_count
          FROM tags t
          WHERE t.usage_count > 0
          ORDER BY t.usage_count DESC
          LIMIT 20
        )
        SELECT
          (SELECT json_agg(json_build_object('sellerId', seller_id, 'totalSales', total_sales)) FROM top_sellers) as top_sellers,
          (SELECT json_agg(json_build_object('tag', name, 'count', usage_count)) FROM popular_tags) as popular_tags,
          (SELECT active_count FROM listing_stats) as total_active,
          (SELECT total_count FROM listing_stats) as total,
          (SELECT avg_price FROM listing_stats) as avg_price
      `;

      const result = await client.query<{
        top_sellers: any;
        popular_tags: any;
        total_active: number;
        total: number;
        avg_price: number;
      }>(query);

      const row = result.rows[0];
      const aggregates: ListingAggregates = {
        totalActiveListings: row.total_active || 0,
        totalListings: row.total || 0,
        averagePrice: Math.round(row.avg_price || 0),
        topSellers: row.top_sellers || [],
        popularTags: row.popular_tags || [],
        lastUpdated: new Date(),
      };

      // Cache the result
      await ListingCacheManager.cacheAggregates(aggregates);
      
      logger.info('Marketplace aggregates computed and cached', { aggregates });
      return aggregates;
    } finally {
      client.release();
    }
  }

  /**
   * Get or compute trending listings
   */
  static async getTrendingListings(
    limit: number = 50,
    forceRefresh: boolean = false
  ): Promise<MarketplaceListingWithDesigns[]> {
    // Try cache first
    if (!forceRefresh) {
      const cached = await ListingCacheManager.getTrendingListings();
      if (cached) {
        logger.debug('Trending listings cache hit', { count: cached.length });
        return cached.slice(0, limit);
      }
    }

    // Compute trending listings
    logger.info('Computing trending listings', { limit });
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const query = `
        WITH recent_sales AS (
          SELECT 
            listing_id,
            COUNT(*) as sales_count,
            MAX(created_at) as last_sale
          FROM design_set_purchases
          WHERE created_at >= NOW() - INTERVAL '7 days'
          GROUP BY listing_id
        )
        SELECT
          ml.*,
          false as purchased,
          COALESCE(
            json_agg(
              jsonb_build_object(
                'id', ud.id,
                'name', ud.name,
                'variant_type', ud.variant_type,
                'image_data_url', ud.image_data_url
              ) ORDER BY ud.created_at
            ) FILTER (WHERE ud.id IS NOT NULL),
            '[]'::json
          ) AS designs,
          COALESCE(
            json_agg(
              jsonb_build_object(
                'id', t.id,
                'name', t.name,
                'displayName', t.display_name,
                'category', t.category,
                'usageCount', t.usage_count
              ) ORDER BY t.usage_count DESC, t.name
            ) FILTER (WHERE t.id IS NOT NULL),
            '[]'::json
          ) AS tags
        FROM marketplace_listings ml
        LEFT JOIN recent_sales rs ON rs.listing_id = ml.id
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        WHERE ml.status = 'active'
          AND ml.deleted_at IS NULL
        GROUP BY ml.id, rs.sales_count, rs.last_sale
        ORDER BY 
          COALESCE(rs.sales_count, 0) DESC,
          ml.total_sales DESC,
          ml.updated_at DESC
        LIMIT $1
      `;

      const result = await client.query<MarketplaceListingWithDesigns & {
        designs: any;
        tags: any;
      }>(query, [limit]);

      const listings = result.rows.map(row => ({
        ...row,
        designs: Array.isArray(row.designs) ? row.designs : [],
        tags: Array.isArray(row.tags) ? row.tags : [],
      }));

      // Cache the result
      await ListingCacheManager.cacheTrendingListings(listings);
      
      logger.info('Trending listings computed and cached', { count: listings.length });
      return listings;
    } finally {
      client.release();
    }
  }

  /**
   * Get or compute popular listings by tag
   */
  static async getPopularByTag(
    tag: string,
    limit: number = 20,
    forceRefresh: boolean = false
  ): Promise<MarketplaceListingWithDesigns[]> {
    // Try cache first
    if (!forceRefresh) {
      const cached = await ListingCacheManager.getPopularByTag(tag);
      if (cached) {
        logger.debug('Popular by tag cache hit', { tag, count: cached.length });
        return cached.slice(0, limit);
      }
    }

    // Compute popular listings by tag
    logger.info('Computing popular listings by tag', { tag, limit });
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const query = `
        SELECT
          ml.*,
          false as purchased,
          COALESCE(
            json_agg(
              jsonb_build_object(
                'id', ud.id,
                'name', ud.name,
                'variant_type', ud.variant_type,
                'image_data_url', ud.image_data_url
              ) ORDER BY ud.created_at
            ) FILTER (WHERE ud.id IS NOT NULL),
            '[]'::json
          ) AS designs,
          COALESCE(
            json_agg(
              jsonb_build_object(
                'id', t.id,
                'name', t.name,
                'displayName', t.display_name,
                'category', t.category,
                'usageCount', t.usage_count
              ) ORDER BY t.usage_count DESC, t.name
            ) FILTER (WHERE t.id IS NOT NULL),
            '[]'::json
          ) AS tags
        FROM marketplace_listings ml
        INNER JOIN listing_tags lt ON lt.listing_id = ml.id
        INNER JOIN tags t_filter ON t_filter.id = lt.tag_id AND t_filter.name = $1
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
        LEFT JOIN listing_tags lt2 ON lt2.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt2.tag_id
        WHERE ml.status = 'active'
          AND ml.deleted_at IS NULL
        GROUP BY ml.id
        ORDER BY ml.total_sales DESC, ml.updated_at DESC
        LIMIT $2
      `;

      const result = await client.query<MarketplaceListingWithDesigns & {
        designs: any;
        tags: any;
      }>(query, [tag, limit]);

      const listings = result.rows.map(row => ({
        ...row,
        designs: Array.isArray(row.designs) ? row.designs : [],
        tags: Array.isArray(row.tags) ? row.tags : [],
      }));

      // Cache the result
      await ListingCacheManager.cachePopularByTag(tag, listings);
      
      logger.info('Popular by tag computed and cached', { tag, count: listings.length });
      return listings;
    } finally {
      client.release();
    }
  }

  /**
   * Get search suggestions based on popular queries
   * Uses actual tracked search queries for better relevance
   */
  static async getSearchSuggestions(
    prefix: string,
    limit: number = 10
  ): Promise<SearchSuggestion[]> {
    // Primary: Get suggestions from tracked search queries
    const trackedSuggestions = await SearchQueryTrackingService.getSearchSuggestions(
      prefix,
      Math.ceil(limit * 0.7), // 70% from tracked queries
    );

    // Fallback: If we don't have enough tracked queries, supplement with tags and titles
    if (trackedSuggestions.length < limit) {
      const pool = neonDatabase.getPool();
      if (!pool) {
        return trackedSuggestions;
      }

      const client = await pool.connect();
      try {
        const remainingLimit = limit - trackedSuggestions.length;
        const trackedQueries = new Set(trackedSuggestions.map(s => s.query.toLowerCase()));

        const query = `
          WITH tag_suggestions AS (
            SELECT 
              name as query,
              usage_count as count,
              'tag' as category
            FROM tags
            WHERE name ILIKE $1
              AND LOWER(name) NOT IN (${Array.from(trackedQueries).map((_, i) => `$${i + 2}`).join(', ') || 'NULL'})
            ORDER BY usage_count DESC
            LIMIT $${trackedQueries.size + 2}
          ),
          title_suggestions AS (
            SELECT DISTINCT
              title as query,
              total_sales as count,
              'listing' as category
            FROM marketplace_listings
            WHERE status = 'active'
              AND deleted_at IS NULL
              AND title ILIKE $1
              AND LOWER(title) NOT IN (${Array.from(trackedQueries).map((_, i) => `$${i + 2}`).join(', ') || 'NULL'})
            ORDER BY total_sales DESC
            LIMIT $${trackedQueries.size + 2}
          )
          SELECT * FROM tag_suggestions
          UNION ALL
          SELECT * FROM title_suggestions
          ORDER BY count DESC
          LIMIT $${trackedQueries.size + 2}
        `;

        const params = [
          `%${prefix}%`,
          ...Array.from(trackedQueries),
          remainingLimit,
        ];

        const result = await client.query<SearchSuggestion>(query, params);
        
        // Combine tracked suggestions with fallback suggestions
        const combined = [
          ...trackedSuggestions,
          ...result.rows.slice(0, remainingLimit),
        ];

        // Sort by relevance (tracked queries first, then by count)
        return combined
          .sort((a, b) => {
            // Prioritize tracked queries (recent_searches category)
            if (a.category === 'recent_searches' && b.category !== 'recent_searches') return -1;
            if (a.category !== 'recent_searches' && b.category === 'recent_searches') return 1;
            // Then sort by count
            return b.count - a.count;
          })
          .slice(0, limit);
      } catch (error: any) {
        logger.error('Failed to get fallback search suggestions', { error: error.message, prefix });
        return trackedSuggestions;
      } finally {
        client.release();
      }
    }

    return trackedSuggestions.slice(0, limit);
  }

  /**
   * Precompute and cache statistics for a listing
   */
  static async precomputeListingStats(
    listingId: string
  ): Promise<PrecomputedListingStats> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const query = `
        WITH purchase_stats AS (
          SELECT 
            COUNT(*) as purchase_count
          FROM design_set_purchases
          WHERE listing_id = $1
        ),
        recent_sales AS (
          SELECT 
            COUNT(*) as recent_count
          FROM design_set_purchases
          WHERE listing_id = $1
            AND created_at >= NOW() - INTERVAL '7 days'
        )
        SELECT
          (SELECT purchase_count FROM purchase_stats) as purchase_count,
          (SELECT recent_count FROM recent_sales) as recent_count
      `;

      const result = await client.query<{
        purchase_count: number;
        recent_count: number;
      }>(query, [listingId]);

      const row = result.rows[0];
      
      // Calculate trending score (recent sales weighted more)
      const trendingScore = (row.recent_count || 0) * 2 + (row.purchase_count || 0);

      const stats: PrecomputedListingStats = {
        listingId,
        viewCount: 0, // Would need view tracking
        purchaseCount: row.purchase_count || 0,
        trendingScore,
        lastUpdated: new Date(),
      };

      return stats;
    } finally {
      client.release();
    }
  }

  /**
   * Refresh all aggregate caches
   */
  static async refreshAllAggregates(): Promise<void> {
    logger.info('Refreshing all aggregate caches');
    const startTime = Date.now();

    const tasks = [
      this.getMarketplaceAggregates(true),
      this.getTrendingListings(50, true),
    ];

    const results = await Promise.allSettled(tasks);
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;
    const duration = Date.now() - startTime;

    logger.info('Aggregate cache refresh completed', {
      successful,
      failed,
      durationMs: duration,
    });

    // Log failures
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        logger.error('Aggregate cache refresh failed', {
          taskIndex: index,
          error: result.reason,
        });
      }
    });
  }

  /**
   * Schedule periodic aggregate refresh
   */
  static schedulePeriodicRefresh(intervalMinutes: number = 30): NodeJS.Timeout {
    logger.info('Scheduling periodic aggregate refresh', { intervalMinutes });

    // Initial refresh
    this.refreshAllAggregates().catch(err => {
      logger.error('Initial aggregate refresh failed', { error: err.message });
    });

    // Schedule periodic refresh
    return setInterval(() => {
      this.refreshAllAggregates().catch(err => {
        logger.error('Periodic aggregate refresh failed', { error: err.message });
      });
    }, intervalMinutes * 60 * 1000);
  }
}

