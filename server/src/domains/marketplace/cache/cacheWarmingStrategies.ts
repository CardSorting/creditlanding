import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { ListingCacheManager, ListingAggregates } from './listingCacheManager';
import { MarketplaceListingWithDesigns } from '../services/listingTypes';
import logger from '../../../shared/utils/logger';

/**
 * Cache warming strategies for marketplace listings
 * Pre-loads frequently accessed data to improve performance
 */
export class ListingCacheWarmingStrategies {
  /**
   * Warm cache with trending listings
   * Based on recent sales and views
   */
  static async warmTrendingListings(client?: PoolClient): Promise<void> {
    logger.info('Warming trending listings cache');
    
    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      logger.warn('Cannot warm trending cache - no database connection');
      return;
    }

    const shouldRelease = !client;

    try {
      // Get top 50 trending listings based on sales in last 7 days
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
          ) AS tags,
          COALESCE(rs.sales_count, 0) as recent_sales,
          COALESCE(rs.last_sale, ml.created_at) as trending_score_date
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
        LIMIT 50
      `;

      const result = await executor.query<MarketplaceListingWithDesigns & { 
        designs: any; 
        tags: any;
        recent_sales: number;
        trending_score_date: Date;
      }>(query);

      const listings = result.rows.map(row => ({
        ...row,
        designs: Array.isArray(row.designs) ? row.designs : [],
        tags: Array.isArray(row.tags) ? row.tags : [],
      }));

      await ListingCacheManager.cacheTrendingListings(listings);
      
      logger.info('Trending listings cache warmed', { count: listings.length });
    } catch (error: any) {
      logger.error('Failed to warm trending listings cache', { error: error.message });
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Warm cache with popular listings by tag
   */
  static async warmPopularByTags(client?: PoolClient): Promise<void> {
    logger.info('Warming popular listings by tags cache');
    
    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      logger.warn('Cannot warm popular by tags cache - no database connection');
      return;
    }

    const shouldRelease = !client;

    try {
      // Get top 10 most used tags
      const tagsQuery = `
        SELECT t.name, t.usage_count
        FROM tags t
        WHERE t.usage_count > 0
        ORDER BY t.usage_count DESC
        LIMIT 10
      `;

      const tagsResult = await executor.query<{ name: string; usage_count: number }>(tagsQuery);
      
      // For each popular tag, get top listings
      for (const tagRow of tagsResult.rows) {
        const listingsQuery = `
          SELECT
            ml.*,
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
          LIMIT 20
        `;

        const listingsResult = await executor.query<MarketplaceListingWithDesigns & {
          designs: any;
          tags: any;
        }>(listingsQuery, [tagRow.name]);

        const listings = listingsResult.rows.map(row => ({
          ...row,
          designs: Array.isArray(row.designs) ? row.designs : [],
          tags: Array.isArray(row.tags) ? row.tags : [],
        }));

        await ListingCacheManager.cachePopularByTag(tagRow.name, listings);
      }

      logger.info('Popular by tags cache warmed', { tagsCount: tagsResult.rows.length });
    } catch (error: any) {
      logger.error('Failed to warm popular by tags cache', { error: error.message });
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Warm cache with marketplace aggregates
   */
  static async warmAggregates(client?: PoolClient): Promise<void> {
    logger.info('Warming aggregates cache');
    
    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      logger.warn('Cannot warm aggregates cache - no database connection');
      return;
    }

    const shouldRelease = !client;

    try {
      // Get aggregate statistics
      const aggregatesQuery = `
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

      const result = await executor.query<{
        top_sellers: any;
        popular_tags: any;
        total_active: number;
        total: number;
        avg_price: number;
      }>(aggregatesQuery);

      const row = result.rows[0];
      const aggregates: ListingAggregates = {
        totalActiveListings: row.total_active || 0,
        totalListings: row.total || 0,
        averagePrice: Math.round(row.avg_price || 0),
        topSellers: row.top_sellers || [],
        popularTags: row.popular_tags || [],
        lastUpdated: new Date(),
      };

      await ListingCacheManager.cacheAggregates(aggregates);
      
      logger.info('Aggregates cache warmed', { aggregates });
    } catch (error: any) {
      logger.error('Failed to warm aggregates cache', { error: error.message });
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Warm cache with recently active sellers' listings
   */
  static async warmActiveSellerListings(client?: PoolClient): Promise<void> {
    logger.info('Warming active seller listings cache');
    
    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      logger.warn('Cannot warm active sellers cache - no database connection');
      return;
    }

    const shouldRelease = !client;

    try {
      // Get sellers who had activity in last 7 days
      const sellersQuery = `
        SELECT DISTINCT seller_id
        FROM marketplace_listings
        WHERE updated_at >= NOW() - INTERVAL '7 days'
          AND deleted_at IS NULL
        LIMIT 50
      `;

      const sellersResult = await executor.query<{ seller_id: string }>(sellersQuery);

      for (const { seller_id } of sellersResult.rows) {
        const listingsQuery = `
          SELECT
            ml.*,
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
          LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
          LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
          LEFT JOIN tags t ON t.id = lt.tag_id
          WHERE ml.seller_id = $1
            AND ml.deleted_at IS NULL
          GROUP BY ml.id
          ORDER BY ml.updated_at DESC
          LIMIT 50
        `;

        const listingsResult = await executor.query<MarketplaceListingWithDesigns & {
          designs: any;
          tags: any;
        }>(listingsQuery, [seller_id]);

        const listings = listingsResult.rows.map(row => ({
          ...row,
          designs: Array.isArray(row.designs) ? row.designs : [],
          tags: Array.isArray(row.tags) ? row.tags : [],
        }));

        await ListingCacheManager.cacheSellerListings(seller_id, listings);
      }

      logger.info('Active seller listings cache warmed', { sellersCount: sellersResult.rows.length });
    } catch (error: any) {
      logger.error('Failed to warm active seller listings cache', { error: error.message });
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Run all cache warming strategies
   */
  static async warmAll(client?: PoolClient): Promise<void> {
    logger.info('Starting comprehensive cache warming');
    const startTime = Date.now();

    const strategies = [
      this.warmTrendingListings(client),
      this.warmPopularByTags(client),
      this.warmAggregates(client),
      this.warmActiveSellerListings(client),
    ];

    const results = await Promise.allSettled(strategies);
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;
    const duration = Date.now() - startTime;

    logger.info('Cache warming completed', {
      total: strategies.length,
      successful,
      failed,
      durationMs: duration,
    });

    // Log failed strategies
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        logger.error('Cache warming strategy failed', {
          index,
          error: result.reason,
        });
      }
    });
  }

  /**
   * Schedule periodic cache warming
   * Recommended: Run every 10-15 minutes for fresh data
   */
  static schedulePeriodicWarming(intervalMinutes: number = 15): NodeJS.Timeout {
    logger.info('Scheduling periodic cache warming', { intervalMinutes });

    // Initial warm
    this.warmAll().catch(err => {
      logger.error('Initial cache warming failed', { error: err.message });
    });

    // Schedule periodic warming
    return setInterval(() => {
      this.warmAll().catch(err => {
        logger.error('Periodic cache warming failed', { error: err.message });
      });
    }, intervalMinutes * 60 * 1000);
  }
}

