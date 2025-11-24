/**
 * Drop Query Service
 * Queries drops directly from the database (independent from marketplace)
 */

import { getDatabasePool } from '../utils/database';
import { DropService } from './dropService';
import { parseTraits } from '../utils/database';
import { DROP_STATUS } from '../constants';

export interface DropListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle: string | null;
  title: string;
  description: string | null;
  price_credits: number;
  status: string;
  is_drop: boolean;
  drop_start_time: Date | null;
  drop_end_time: Date | null;
  drop_status: string | null;
  drop_teaser: string | null;
  stock_limit: number | null;
  stock_available: number | null;
  drop_collection_name: string | null;
  drop_rarity: string | null;
  drop_traits: any | null;
  created_at: Date;
  updated_at: Date;
}

export interface DropQueryOptions {
  sellerId?: string;
  status?: string;
  dropStatus?: string;
  limit?: number;
  offset?: number;
}

/**
 * Service for querying drops from the database
 */
export class DropQueryService {
  /**
   * Get drops with optional filters
   */
  static async getDrops(options: DropQueryOptions = {}): Promise<{
    listings: DropListing[];
    total: number;
  }> {
    const pool = getDatabasePool();
    const limit = options.limit || 20;
    const offset = options.offset || 0;

    const conditions: string[] = ['is_drop = true', "status = 'active'", 'deleted_at IS NULL'];
    const params: any[] = [];
    let paramIndex = 1;

    if (options.sellerId) {
      conditions.push(`seller_id = $${paramIndex}`);
      params.push(options.sellerId);
      paramIndex++;
    }

    if (options.dropStatus) {
      conditions.push(`drop_status = $${paramIndex}`);
      params.push(options.dropStatus);
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');

    // Get total count
    const countResult = await pool.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM marketplace_listings
        WHERE ${whereClause}
      `,
      params
    );

    const total = parseInt(countResult.rows[0]?.count || '0', 10);

    // Get listings
    const result = await pool.query<DropListing>(
      `
        SELECT 
          id,
          design_set_id,
          seller_id,
          seller_handle,
          title,
          description,
          price_credits,
          status,
          is_drop,
          drop_start_time,
          drop_end_time,
          drop_status,
          drop_teaser,
          stock_limit,
          stock_available,
          drop_collection_name,
          drop_rarity,
          drop_traits,
          created_at,
          updated_at
        FROM marketplace_listings
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `,
      [...params, limit, offset]
    );

    return {
      listings: result.rows,
      total,
    };
  }

  /**
   * Get upcoming drops
   */
  static async getUpcomingDrops(limit: number = 20, offset: number = 0): Promise<DropListing[]> {
    const result = await this.getDrops({
      dropStatus: DROP_STATUS.UPCOMING,
      limit,
      offset,
    });
    return result.listings;
  }

  /**
   * Get live drops
   */
  static async getLiveDrops(limit: number = 20, offset: number = 0): Promise<DropListing[]> {
    const result = await this.getDrops({
      dropStatus: DROP_STATUS.LIVE,
      limit,
      offset,
    });
    return result.listings;
  }

  /**
   * Get drops for a seller
   * @param sellerId - The seller ID
   * @param status - Optional status filter: 'all', 'live', 'upcoming', or 'ended'
   */
  static async getSellerDrops(
    sellerId: string,
    status?: 'all' | 'live' | 'upcoming' | 'ended'
  ): Promise<DropListing[]> {
    const options: DropQueryOptions = {
      sellerId,
      limit: 1000, // Get all seller drops
    };

    // Map status to dropStatus if not 'all'
    if (status && status !== 'all') {
      options.dropStatus = DROP_STATUS[status.toUpperCase() as keyof typeof DROP_STATUS];
    }

    const result = await this.getDrops(options);
    return result.listings;
  }
}

