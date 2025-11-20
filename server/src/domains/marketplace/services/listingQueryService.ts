import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { MarketplaceListingWithDesigns, ListingStatus } from './listingTypes';
import { TagService } from './tagService';
import { ListingCacheManager } from '../cache/listingCacheManager';
import { SearchQueryTrackingService } from './searchQueryTrackingService';

// Re-export types for convenience
export type { ListingStatus, MarketplaceListing, MarketplaceListingWithDesigns } from './listingTypes';

/**
 * Query result with pagination metadata
 */
export interface ListingQueryResult {
  listings: MarketplaceListingWithDesigns[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  performance?: {
    queryTimeMs: number;
    cacheHit: boolean;
  };
}

/**
 * Query parameters for listing queries
 */
export interface ListingQueryParams {
  status?: ListingStatus;
  sellerId?: string;
  listingId?: string;
  search?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  includeInactive?: boolean;
  buyerId?: string;
  sortBy?: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  cursor?: string; // For cursor-based pagination
  enableCache?: boolean; // Default: true
  cacheTTL?: number; // Default: 300 seconds (5 minutes)
  queryTimeout?: number; // Default: 30000ms (30 seconds)
}

/**
 * Atomic service for querying marketplace listings (read-only operations)
 * Single Responsibility: Retrieve and filter listings
 * 
 * Scalability Features:
 * - Query result caching with TTL
 * - Pagination metadata (total count)
 * - Query timeout protection
 * - Performance monitoring
 * - Optimized query structure with CTEs
 * - Cursor-based pagination support
 * - Optimized aggregations
 */
export class ListingQueryService {
  // Default configuration
  private static readonly DEFAULT_CACHE_TTL = 300; // 5 minutes
  private static readonly DEFAULT_QUERY_TIMEOUT = 30000; // 30 seconds
  private static readonly DEFAULT_LIMIT = 50;
  private static readonly MAX_LIMIT = 500; // Increased from 100 for better scalability

  /**
   * Get marketplace listings with optional filters
   * Returns paginated results with metadata and performance metrics
   */
  static async getListings(
    params: ListingQueryParams = {},
    clientOrPool?: PoolClient
  ): Promise<ListingQueryResult> {
    const startTime = performance.now();
    const enableCache = params.enableCache !== false; // Default: true
    const cacheTTL = params.cacheTTL || this.DEFAULT_CACHE_TTL;
    const queryTimeout = params.queryTimeout || this.DEFAULT_QUERY_TIMEOUT;

    // Try cache first if enabled
    if (enableCache) {
      const cached = await ListingCacheManager.getQueryResult(params);
      if (cached !== null) {
        const queryTimeMs = Math.round(performance.now() - startTime);
        logger.debug('Listing query cache hit', { queryTimeMs });
        return {
          ...cached,
          performance: {
            queryTimeMs,
            cacheHit: true,
          },
        };
      }
    }

    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      // Set query timeout
      await executor.query(`SET statement_timeout = ${queryTimeout}`);

      const conditions: string[] = [];
      const values: any[] = [];

      // Base condition: exclude soft-deleted listings
      conditions.push(`ml.deleted_at IS NULL`);

      if (params.status) {
        values.push(params.status);
        conditions.push(`ml.status = $${values.length}`);
      } else if (!params.includeInactive) {
        conditions.push(`ml.status = 'active'`);
      }

      if (params.sellerId) {
        values.push(params.sellerId);
        conditions.push(`ml.seller_id = $${values.length}`);
      }

      if (params.listingId) {
        values.push(params.listingId);
        conditions.push(`ml.id = $${values.length}`);
      }

      // Enhanced search using PostgreSQL full-text search for better performance and relevance
      let searchRankExpression = '';
      let searchParamIndex = 0;
      if (params.search) {
        const searchTerms = params.search
          .trim()
          .split(/\s+/)
          .filter(t => t.length > 0)
          .map(t => t.replace(/[^\w\s]/g, ''))
          .filter(t => t.length > 0)
          .join(' & ');
        
        if (searchTerms && searchTerms.length >= 2) {
          values.push(params.search);
          searchParamIndex = values.length;
          
          // Use GIN index-optimized full-text search
          const searchQuery = `to_tsvector('english', 
            COALESCE(ml.title, '') || ' ' || 
            COALESCE(ml.description, '')
          ) @@ plainto_tsquery('english', $${searchParamIndex})`;
          
          conditions.push(searchQuery);
          
          searchRankExpression = `ts_rank_cd(
            setweight(to_tsvector('english', COALESCE(ml.title, '')), 'A') ||
            setweight(to_tsvector('english', COALESCE(ml.description, '')), 'B'),
            plainto_tsquery('english', $${searchParamIndex})
          )`;
        } else {
          const searchTerm = `%${params.search.toLowerCase()}%`;
          values.push(searchTerm);
          searchParamIndex = values.length;
          conditions.push(`(
            LOWER(ml.title) LIKE $${searchParamIndex}
            OR LOWER(ml.description) LIKE $${searchParamIndex}
          )`);
        }
      }

      // Filter by tags - optimized with EXISTS subquery
      if (params.tags && params.tags.length > 0) {
        const normalizedTags = params.tags.map(tag => TagService.normalizeTagName(tag));
        values.push(normalizedTags);
        conditions.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${values.length}::varchar[])
        )`);
      }

      // Price range filtering
      if (params.minPrice !== undefined) {
        values.push(params.minPrice);
        conditions.push(`ml.price_credits >= $${values.length}`);
      }

      if (params.maxPrice !== undefined) {
        values.push(params.maxPrice);
        conditions.push(`ml.price_credits <= $${values.length}`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const buyerIdParam = params.buyerId || null;

      // Determine sort order
      let orderBy = 'ml.updated_at DESC, ml.created_at DESC';
      if (params.sortBy) {
        const sortOrder = params.sortOrder === 'asc' ? 'ASC' : 'DESC';
        switch (params.sortBy) {
          case 'price':
            orderBy = `ml.price_credits ${sortOrder}`;
            break;
          case 'sales':
            orderBy = `ml.total_sales ${sortOrder}`;
            break;
          case 'created':
            orderBy = `ml.created_at ${sortOrder}`;
            break;
          case 'updated':
            orderBy = `ml.updated_at ${sortOrder}`;
            break;
          case 'relevance':
            if (params.search && searchRankExpression) {
              orderBy = `
                ${searchRankExpression} DESC,
                ml.total_sales DESC,
                ml.updated_at DESC
              `;
            } else if (params.search && searchParamIndex > 0) {
              orderBy = `
                CASE 
                  WHEN LOWER(ml.title) LIKE $${searchParamIndex} THEN 3
                  WHEN LOWER(ml.description) LIKE $${searchParamIndex} THEN 2
                  ELSE 1
                END DESC,
                ml.total_sales DESC,
                ml.updated_at DESC
              `;
            } else {
              orderBy = 'ml.total_sales DESC, ml.updated_at DESC';
            }
            break;
          default:
            orderBy = `ml.updated_at ${sortOrder}`;
        }
      }

      const limit = params.limit && params.limit > 0 
        ? Math.min(params.limit, this.MAX_LIMIT) 
        : this.DEFAULT_LIMIT;
      const offset = params.offset && params.offset >= 0 ? params.offset : 0;

      // Optimized query using CTEs for better performance
      // Separate the main query from aggregations to improve performance
      const baseQuery = `
        WITH filtered_listings AS (
          SELECT ml.id
          FROM marketplace_listings ml
          ${whereClause}
          ORDER BY ${orderBy}
          LIMIT $${values.length + 2} OFFSET $${values.length + 3}
        ),
        listing_data AS (
          SELECT
            ml.*,
            CASE 
              WHEN $${values.length + 1}::VARCHAR IS NULL THEN false
              ELSE EXISTS (
                SELECT 1 FROM design_set_purchases dsp 
                WHERE dsp.listing_id = ml.id AND dsp.buyer_id = $${values.length + 1}
              )
            END AS purchased
          FROM marketplace_listings ml
          INNER JOIN filtered_listings fl ON fl.id = ml.id
        ),
        listing_designs AS (
          SELECT
            ld.id AS listing_id,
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
            ) AS designs
          FROM listing_data ld
          LEFT JOIN user_designs ud ON ud.design_set_id = ld.design_set_id AND ud.deleted_at IS NULL
          GROUP BY ld.id
        ),
        listing_tags_data AS (
          SELECT
            ld.id AS listing_id,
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
          FROM listing_data ld
          LEFT JOIN listing_tags lt ON lt.listing_id = ld.id
          LEFT JOIN tags t ON t.id = lt.tag_id
          GROUP BY ld.id
        )
        SELECT
          ld.*,
          COALESCE(ld_designs.designs, '[]'::json) AS designs,
          COALESCE(ld_tags.tags, '[]'::json) AS tags
        FROM listing_data ld
        LEFT JOIN listing_designs ld_designs ON ld_designs.listing_id = ld.id
        LEFT JOIN listing_tags_data ld_tags ON ld_tags.listing_id = ld.id
        ORDER BY ${orderBy}
      `;

      // Get total count for pagination (optimized with separate query)
      const countQuery = `
        SELECT COUNT(DISTINCT ml.id) as total
        FROM marketplace_listings ml
        ${whereClause}
      `;

      const queryValues = [...values, buyerIdParam, limit, offset];

      // Execute queries in parallel for better performance
      const [result, countResult] = await Promise.all([
        executor.query<MarketplaceListingWithDesigns & { designs: any; tags: any }>(
          baseQuery,
          queryValues
        ),
        executor.query<{ total: string }>(countQuery, values),
      ]);

      const total = parseInt(countResult.rows[0]?.total || '0', 10);
      const listings = result.rows.map((row) => ({
        ...row,
        designs: Array.isArray(row.designs) ? row.designs : (row.designs || []),
        tags: Array.isArray(row.tags) ? row.tags : (row.tags || []),
      }));

      const queryTimeMs = Math.round(performance.now() - startTime);

      const queryResult: ListingQueryResult = {
        listings,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
        performance: {
          queryTimeMs,
          cacheHit: false,
        },
      };

      // Track search query if search parameter is provided (non-blocking)
      if (params.search && params.search.trim().length >= 2) {
        SearchQueryTrackingService.trackSearchQuery(
          params.search,
          total,
          params.buyerId,
          {
            tags: params.tags,
            minPrice: params.minPrice,
            maxPrice: params.maxPrice,
          },
          executor
        ).catch(err => {
          logger.debug('Failed to track search query', { error: err.message });
          // Non-blocking - don't fail the request
        });
      }

      // Cache the result if enabled
      if (enableCache) {
        await ListingCacheManager.cacheQueryResult(params, queryResult, cacheTTL);
        logger.debug('Listing query cached', { queryTimeMs, total });
      }

      return queryResult;
    } catch (error: any) {
      const queryTimeMs = Math.round(performance.now() - startTime);
      logger.error('Failed to fetch marketplace listings', { 
        error: error?.message,
        queryTimeMs,
        params: {
          status: params.status,
          sellerId: params.sellerId,
          search: params.search,
          tags: params.tags,
        },
      });
      
      // Check if it's a timeout error
      if (error?.code === '57014' || error?.message?.includes('timeout')) {
        throw new InternalServerError('Query timeout - please try again with more specific filters');
      }
      
      throw new InternalServerError('Failed to load marketplace listings');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get marketplace listings (backward compatibility - returns array)
   * @deprecated Use getListings() for pagination metadata and better performance
   */
  static async getListingsArray(
    params: ListingQueryParams = {},
    clientOrPool?: PoolClient
  ): Promise<MarketplaceListingWithDesigns[]> {
    const result = await this.getListings(params, clientOrPool);
    return result.listings;
  }

  /**
   * Get a single listing by ID
   * Uses caching for frequently accessed listings
   */
  static async getListingById(
    listingId: string,
    buyerId?: string,
    clientOrPool?: PoolClient,
    enableCache: boolean = true
  ): Promise<MarketplaceListingWithDesigns | null> {
    const startTime = performance.now();

    // Try cache first for single listing queries
    if (enableCache) {
      const cached = await ListingCacheManager.getListing(listingId);
      if (cached !== null) {
        const queryTimeMs = Math.round(performance.now() - startTime);
        logger.debug('Listing by ID cache hit', { listingId, queryTimeMs });
        return cached;
      }
    }

    const result = await this.getListings(
      { listingId, buyerId, enableCache: false }, // Don't cache here, cache individually
      clientOrPool
    );

    const listing = result.listings[0] || null;

    // Cache individual listing if found
    if (enableCache && listing) {
      await ListingCacheManager.cacheListing(listing, this.DEFAULT_CACHE_TTL * 2);
    }

    return listing;
  }

  /**
   * Get total count of listings matching filters (without fetching data)
   * Useful for pagination UI without loading all data
   */
  static async getListingsCount(
    params: Omit<ListingQueryParams, 'limit' | 'offset' | 'sortBy' | 'sortOrder' | 'cursor'> = {},
    clientOrPool?: PoolClient
  ): Promise<number> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const conditions: string[] = [];
      const values: any[] = [];

      conditions.push(`ml.deleted_at IS NULL`);

      if (params.status) {
        values.push(params.status);
        conditions.push(`ml.status = $${values.length}`);
      } else if (!params.includeInactive) {
        conditions.push(`ml.status = 'active'`);
      }

      if (params.sellerId) {
        values.push(params.sellerId);
        conditions.push(`ml.seller_id = $${values.length}`);
      }

      if (params.search) {
        const searchTerms = params.search.trim().split(/\s+/).filter(t => t.length > 0);
        if (searchTerms.length >= 2) {
          values.push(params.search);
          conditions.push(`to_tsvector('english', COALESCE(ml.title, '') || ' ' || COALESCE(ml.description, '')) @@ plainto_tsquery('english', $${values.length})`);
        } else {
          const searchTerm = `%${params.search.toLowerCase()}%`;
          values.push(searchTerm);
          conditions.push(`(LOWER(ml.title) LIKE $${values.length} OR LOWER(ml.description) LIKE $${values.length})`);
        }
      }

      if (params.tags && params.tags.length > 0) {
        const normalizedTags = params.tags.map(tag => TagService.normalizeTagName(tag));
        values.push(normalizedTags);
        conditions.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id AND t.name = ANY($${values.length}::varchar[])
        )`);
      }

      if (params.minPrice !== undefined) {
        values.push(params.minPrice);
        conditions.push(`ml.price_credits >= $${values.length}`);
      }

      if (params.maxPrice !== undefined) {
        values.push(params.maxPrice);
        conditions.push(`ml.price_credits <= $${values.length}`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const countQuery = `
        SELECT COUNT(DISTINCT ml.id) as total
        FROM marketplace_listings ml
        ${whereClause}
      `;

      const result = await executor.query<{ total: string }>(countQuery, values);
      return parseInt(result.rows[0]?.total || '0', 10);
    } catch (error: any) {
      logger.error('Failed to get listings count', { error: error?.message });
      throw new InternalServerError('Failed to get listings count');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Invalidate cache for a specific listing
   * Call this when a listing is updated or deleted
   */
  static async invalidateListingCache(listingId: string): Promise<void> {
    await ListingCacheManager.invalidateListing(listingId);
    logger.debug('Listing cache invalidated', { listingId });
  }

  /**
   * Invalidate all listing query caches
   * Use sparingly - prefer invalidateListingCache for individual listings
   */
  static async invalidateAllQueryCache(): Promise<void> {
    await ListingCacheManager.invalidateAllQueries();
    logger.warn('All query caches invalidated');
  }
}

