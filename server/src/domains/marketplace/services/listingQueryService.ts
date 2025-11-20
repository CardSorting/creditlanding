import { PoolClient } from 'pg';
import { neonDatabase } from './neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { MarketplaceListing, MarketplaceListingWithDesigns, ListingStatus } from './listingTypes';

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
      includeInactive?: boolean;
      buyerId?: string;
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

      if (params.search) {
        values.push(`%${params.search.toLowerCase()}%`);
        conditions.push(`LOWER(ml.title) LIKE $${values.length}`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const buyerIdParam = params.buyerId || null;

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
          CASE 
            WHEN $${values.length + 1}::VARCHAR IS NULL THEN false
            ELSE EXISTS (
              SELECT 1 FROM design_set_purchases dsp 
              WHERE dsp.listing_id = ml.id AND dsp.buyer_id = $${values.length + 1}
            )
          END AS purchased
        FROM marketplace_listings ml
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id
        ${whereClause}
        GROUP BY ml.id
        ORDER BY ml.updated_at DESC, ml.created_at DESC
      `;

      const result = await executor.query<MarketplaceListingWithDesigns>(
        query,
        [...values, buyerIdParam]
      );

      return result.rows.map((row) => ({
        ...row,
        designs: (row as any).designs || [],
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

