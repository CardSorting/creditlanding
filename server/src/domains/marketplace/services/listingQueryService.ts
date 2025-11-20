import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { MarketplaceListingWithDesigns, ListingStatus } from './listingTypes';
import { TagService } from './tagService';

// Re-export types for convenience
export type { ListingStatus, MarketplaceListing, MarketplaceListingWithDesigns } from './listingTypes';

/**
 * Atomic service for querying marketplace listings (read-only operations)
 * Single Responsibility: Retrieve and filter listings
 */
export class ListingQueryService {
  /**
   * Get marketplace listings with optional filters
   */
  static async getListings(
    params: {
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
    } = {},
    clientOrPool?: PoolClient
  ): Promise<MarketplaceListingWithDesigns[]> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const conditions: string[] = [];
      const values: any[] = [];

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
        // Prepare search query for full-text search
        // Remove special characters and create searchable terms
        const searchTerms = params.search
          .trim()
          .split(/\s+/)
          .filter(t => t.length > 0)
          .map(t => t.replace(/[^\w\s]/g, ''))
          .filter(t => t.length > 0)
          .join(' & ');
        
        if (searchTerms && searchTerms.length >= 2) {
          // Use full-text search with tsvector for better performance
          // Create a searchable text vector from title, description, and tags
          values.push(params.search);
          searchParamIndex = values.length;
          
          const searchQuery = `to_tsvector('english', 
            COALESCE(ml.title, '') || ' ' || 
            COALESCE(ml.description, '') || ' ' ||
            COALESCE(
              (SELECT string_agg(t.name || ' ' || COALESCE(t.display_name, ''), ' ')
               FROM listing_tags lt
               INNER JOIN tags t ON t.id = lt.tag_id
               WHERE lt.listing_id = ml.id),
              ''
            )
          ) @@ plainto_tsquery('english', $${searchParamIndex})`;
          
          conditions.push(searchQuery);
          
          // Calculate relevance score using ts_rank (for ORDER BY, calculated inline)
          // Higher weight for title matches (A), then description (B), then tags (C)
          searchRankExpression = `ts_rank_cd(
            setweight(to_tsvector('english', COALESCE(ml.title, '')), 'A') ||
            setweight(to_tsvector('english', COALESCE(ml.description, '')), 'B') ||
            setweight(to_tsvector('english', COALESCE(
              (SELECT string_agg(t.name || ' ' || COALESCE(t.display_name, ''), ' ')
               FROM listing_tags lt
               INNER JOIN tags t ON t.id = lt.tag_id
               WHERE lt.listing_id = ml.id),
              ''
            )), 'C'),
            plainto_tsquery('english', $${searchParamIndex})
          )`;
        } else {
          // Fallback to LIKE search for very short queries or special characters
          const searchTerm = `%${params.search.toLowerCase()}%`;
          values.push(searchTerm);
          searchParamIndex = values.length;
          conditions.push(`(
            LOWER(ml.title) LIKE $${searchParamIndex}
            OR LOWER(ml.description) LIKE $${searchParamIndex}
            OR EXISTS (
              SELECT 1 FROM listing_tags lt
              INNER JOIN tags t ON t.id = lt.tag_id
              WHERE lt.listing_id = ml.id
                AND (LOWER(t.name) LIKE $${searchParamIndex} OR LOWER(t.display_name) LIKE $${searchParamIndex})
            )
          )`);
        }
      }

      // Filter by tags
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
              // Use full-text search relevance score with additional factors
              // Calculate relevance inline in ORDER BY to avoid GROUP BY issues
              orderBy = `
                ${searchRankExpression} DESC,
                ml.total_sales DESC,
                ml.updated_at DESC
              `;
            } else if (params.search && searchParamIndex > 0) {
              // Fallback relevance for LIKE searches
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

      const limit = params.limit && params.limit > 0 ? Math.min(params.limit, 100) : 50;
      const offset = params.offset && params.offset >= 0 ? params.offset : 0;

      const query = `
        SELECT
          ml.*,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', ud.id,
                'name', ud.name,
                'variant_type', ud.variant_type,
                'image_data_url', ud.image_data_url
              )
            ) FILTER (WHERE ud.id IS NOT NULL),
            '[]'
          ) AS designs,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', t.id,
                'name', t.name,
                'displayName', t.display_name,
                'category', t.category,
                'usageCount', t.usage_count
              )
            ) FILTER (WHERE t.id IS NOT NULL),
            '[]'
          ) AS tags,
          CASE 
            WHEN $${values.length + 1}::VARCHAR IS NULL THEN false
            ELSE EXISTS (
              SELECT 1 FROM design_set_purchases dsp 
              WHERE dsp.listing_id = ml.id AND dsp.buyer_id = $${values.length + 1}
            )
          END AS purchased
        FROM marketplace_listings ml
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        ${whereClause}
        GROUP BY ml.id
        ORDER BY ${orderBy}
        LIMIT $${values.length + 2} OFFSET $${values.length + 3}
      `;

      const queryValues = [...values, buyerIdParam, limit, offset];

      const result = await executor.query<MarketplaceListingWithDesigns>(
        query,
        queryValues
      );

      return result.rows.map((row) => ({
        ...row,
        designs: (row as any).designs || [],
        tags: (row as any).tags || [],
      }));
    } catch (error: any) {
      logger.error('Failed to fetch marketplace listings', { error: error?.message });
      throw new InternalServerError('Failed to load marketplace listings');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get a single listing by ID
   */
  static async getListingById(
    listingId: string,
    buyerId?: string,
    clientOrPool?: PoolClient
  ): Promise<MarketplaceListingWithDesigns | null> {
    const listings = await this.getListings(
      { listingId, buyerId },
      clientOrPool
    );
    return listings[0] || null;
  }
}

