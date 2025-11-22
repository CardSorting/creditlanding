/**
 * Avatar Marketplace Service
 * 
 * Handles marketplace operations for avatars:
 * - Creating listings for avatars
 * - Querying avatar listings
 * - Processing avatar purchases
 * - Creator statistics
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { withTransaction } from '../../../infrastructure/database/transaction';
import { WalletService, CreditService } from '../../credits';
import { PurchaseOperations } from '../../credits/services/purchaseOperations';
import { TRANSACTION_TYPE } from '../../credits/constants';

export interface AvatarListing {
  id: string;
  avatar_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: 'active' | 'paused' | 'sold' | 'cancelled';
  total_sales: number;
  created_at: Date;
  updated_at: Date;
}

export interface AvatarListingWithAvatar extends AvatarListing {
  avatar: {
    id: string;
    userId: string;
    stylePrompt: string;
    outputImageUrl: string | null;
    status: string;
    createdAt: Date;
    originalCreatorId?: string | null;
    attributionType?: string | null;
  };
}

export interface CreatorStats {
  userId: string;
  totalListings: number;
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  avatarCount: number;
}

export class AvatarMarketplaceService {
  /**
   * Create a listing for an avatar
   */
  static async createListing(
    sellerId: string,
    input: {
      avatarId: string;
      title: string;
      description?: string;
      priceCredits: number;
      sellerHandle?: string;
    }
  ): Promise<AvatarListingWithAvatar> {
    if (input.priceCredits < 10) {
      throw new BadRequestError('Minimum price is 10 credits');
    }
    if (input.priceCredits > 100000) {
      throw new BadRequestError('Maximum price is 100000 credits');
    }
    if (!input.title || input.title.length < 3) {
      throw new BadRequestError('Title must be at least 3 characters');
    }
    if (input.title.length > 255) {
      throw new BadRequestError('Title cannot exceed 255 characters');
    }

    return await withTransaction(async (client) => {
      // Verify avatar exists and belongs to seller
      const avatarResult = await client.query(
        `SELECT id, user_id, style_prompt, output_image_url, status, created_at, original_creator_id, attribution_type
         FROM avatar_forge_requests
         WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
        [input.avatarId, sellerId]
      );

      if (avatarResult.rows.length === 0) {
        throw new NotFoundError('Avatar not found or you do not own this avatar');
      }

      const avatar = avatarResult.rows[0];

      if (avatar.status !== 'completed') {
        throw new BadRequestError('Only completed avatars can be listed');
      }

      if (!avatar.output_image_url) {
        throw new BadRequestError('Avatar must have an output image to be listed');
      }

      // Check if avatar is already listed
      const existingListing = await client.query(
        `SELECT id FROM avatar_listings 
         WHERE avatar_id = $1 AND seller_id = $2 AND status = 'active'`,
        [input.avatarId, sellerId]
      );

      if (existingListing.rows.length > 0) {
        throw new BadRequestError('This avatar is already listed');
      }

      // Create listing
      const listingResult = await client.query<AvatarListing>(
        `INSERT INTO avatar_listings (
          avatar_id, seller_id, seller_handle, title, description, price_credits, status
        ) VALUES ($1, $2, $3, $4, $5, $6, 'active')
        RETURNING *`,
        [
          input.avatarId,
          sellerId,
          input.sellerHandle || null,
          input.title,
          input.description || null,
          input.priceCredits,
        ]
      );

      const listing = listingResult.rows[0];

      logger.info('Avatar listing created', {
        listingId: listing.id,
        avatarId: input.avatarId,
        sellerId,
        priceCredits: input.priceCredits,
      });

      return {
        ...listing,
        avatar: {
          id: avatar.id,
          userId: avatar.user_id,
          stylePrompt: avatar.style_prompt,
          outputImageUrl: avatar.output_image_url,
          status: avatar.status,
          createdAt: avatar.created_at,
          originalCreatorId: avatar.original_creator_id,
          attributionType: avatar.attribution_type,
        },
      };
    });
  }

  /**
   * Get avatar listings with optional filters
   */
  static async getListings(options: {
    status?: 'active' | 'paused' | 'sold' | 'cancelled' | 'all';
    sellerId?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sortBy?: 'price' | 'created' | 'sales' | 'trending' | 'volume';
    sortOrder?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
    attributionType?: string | string[];
    originalCreatorOnly?: boolean;
  } = {}): Promise<{
    listings: AvatarListingWithAvatar[];
    total: number;
    limit: number;
    offset: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    const {
      status = 'active',
      sellerId,
      minPrice,
      maxPrice,
      search,
      sortBy = 'created',
      sortOrder = 'desc',
      limit = 20,
      offset = 0,
      attributionType,
      originalCreatorOnly,
    } = options;

    // Build WHERE clause
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (status !== 'all') {
      conditions.push(`al.status = $${paramIndex++}`);
      params.push(status);
    }

    if (sellerId) {
      conditions.push(`al.seller_id = $${paramIndex++}`);
      params.push(sellerId);
    }

    if (minPrice !== undefined) {
      conditions.push(`al.price_credits >= $${paramIndex++}`);
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      conditions.push(`al.price_credits <= $${paramIndex++}`);
      params.push(maxPrice);
    }

    if (search) {
      // Use full-text search if search term is substantial, otherwise use ILIKE
      const searchTerm = search.trim();
      if (searchTerm.length >= 3) {
        // Full-text search with ranking
        conditions.push(`(
          to_tsvector('english', COALESCE(al.title, '') || ' ' || COALESCE(al.description, '') || ' ' || COALESCE(afr.style_prompt, '')) 
          @@ plainto_tsquery('english', $${paramIndex})
        )`);
        params.push(searchTerm);
        paramIndex++;
      } else {
        // Simple ILIKE for short terms
        conditions.push(`(al.title ILIKE $${paramIndex} OR al.description ILIKE $${paramIndex} OR afr.style_prompt ILIKE $${paramIndex})`);
        params.push(`%${searchTerm}%`);
        paramIndex++;
      }
    }

    if (attributionType) {
      if (Array.isArray(attributionType) && attributionType.length > 0) {
        conditions.push(`afr.attribution_type = ANY($${paramIndex++}::varchar[])`);
        params.push(attributionType);
      } else if (typeof attributionType === 'string') {
        conditions.push(`afr.attribution_type = $${paramIndex++}`);
        params.push(attributionType);
      }
    }

    if (originalCreatorOnly) {
      conditions.push(`afr.attribution_type = 'original'`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Build ORDER BY clause with advanced sorting
    let orderBy = 'al.created_at DESC';
    let orderByExpression = '';
    
    if (sortBy === 'price') {
      orderBy = `al.price_credits ${sortOrder.toUpperCase()}`;
    } else if (sortBy === 'sales') {
      orderBy = `al.total_sales ${sortOrder.toUpperCase()}`;
    } else if (sortBy === 'created') {
      orderBy = `al.created_at ${sortOrder.toUpperCase()}`;
    } else if (sortBy === 'trending') {
      // Trending: based on recent sales velocity
      orderBy = `(
        COUNT(DISTINCT CASE WHEN ap.created_at >= NOW() - INTERVAL '7 days' THEN ap.id END)::numeric / 7.0
      ) ${sortOrder.toUpperCase()}, al.total_sales DESC`;
      orderByExpression = `LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id`;
    } else if (sortBy === 'volume') {
      // Volume: total sales volume
      orderBy = `COALESCE(SUM(ap.credits_spent), 0) ${sortOrder.toUpperCase()}`;
      orderByExpression = `LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id`;
    }

    // Add search ranking if searching (use the search param index)
    if (search && search.trim().length >= 3) {
      // Find the search param index
      const searchParamIndex = params.findIndex(p => typeof p === 'string' && (p.includes(search.trim()) || search.trim().includes(p)));
      if (searchParamIndex >= 0) {
        const searchRank = `ts_rank_cd(
          setweight(to_tsvector('english', COALESCE(al.title, '')), 'A') ||
          setweight(to_tsvector('english', COALESCE(al.description, '')), 'B') ||
          setweight(to_tsvector('english', COALESCE(afr.style_prompt, '')), 'C'),
          plainto_tsquery('english', $${searchParamIndex + 1})
        )`;
        orderBy = `${searchRank} DESC, ${orderBy}`;
      }
    }

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) as total
       FROM avatar_listings al
       INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id
       ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total, 10);

    // Get listings with proper joins for sorting
    const joinClause = orderByExpression || '';
    const listingsResult = await pool.query(
      `SELECT 
        al.*,
        afr.id as avatar_id,
        afr.user_id as avatar_user_id,
        afr.style_prompt,
        afr.output_image_url,
        afr.status as avatar_status,
        afr.created_at as avatar_created_at,
        afr.original_creator_id,
        afr.attribution_type
       FROM avatar_listings al
       INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id
       ${joinClause}
       ${whereClause}
       ${sortBy === 'trending' || sortBy === 'volume' ? 'GROUP BY al.id, afr.id' : ''}
       ORDER BY ${orderBy}
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, limit, offset]
    );

    const listings: AvatarListingWithAvatar[] = listingsResult.rows.map((row) => ({
      id: row.id,
      avatar_id: row.avatar_id,
      seller_id: row.seller_id,
      seller_handle: row.seller_handle,
      title: row.title,
      description: row.description,
      price_credits: row.price_credits,
      status: row.status,
      total_sales: row.total_sales,
      created_at: row.created_at,
      updated_at: row.updated_at,
      avatar: {
        id: row.avatar_id,
        userId: row.avatar_user_id,
        stylePrompt: row.style_prompt,
        outputImageUrl: row.output_image_url,
        status: row.avatar_status,
        createdAt: row.avatar_created_at,
        originalCreatorId: row.original_creator_id,
        attributionType: row.attribution_type,
      },
    }));

    return {
      listings,
      total,
      limit,
      offset,
    };
  }

  /**
   * Purchase an avatar listing
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ): Promise<{
    purchaseId: string;
    buyerWallet: any;
    sellerWallet: any;
  }> {
    return await withTransaction(async (client) => {
      // Get listing with lock
      const listingResult = await client.query<AvatarListing>(
        `SELECT * FROM avatar_listings WHERE id = $1 FOR UPDATE`,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingResult.rows[0];

      if (listing.status !== 'active') {
        throw new BadRequestError('Listing is not active');
      }

      if (listing.seller_id === buyerId) {
        throw new BadRequestError('Cannot purchase your own listing');
      }

      // Check buyer balance
      const buyerBalance = await CreditService.getBalance(buyerId, client);
      if (buyerBalance < listing.price_credits) {
        throw new BadRequestError('Insufficient credits');
      }

      // Check for duplicate purchase (idempotency)
      if (idempotencyKey) {
        const dupCheck = await client.query(
          `SELECT id FROM avatar_purchases 
           WHERE listing_id = $1 AND buyer_id = $2 AND idempotency_key = $3`,
          [listingId, buyerId, idempotencyKey]
        );
        if (dupCheck.rows.length > 0) {
          throw new BadRequestError('Duplicate purchase detected');
        }
      }

      // Process credit transfer
      const creditResult = await PurchaseOperations.processPurchaseCredits(
        client,
        {
          buyerId,
          sellerId: listing.seller_id,
          amount: listing.price_credits,
          listingId: listing.id,
          listingTitle: listing.title,
          description: `Purchased avatar "${listing.title}"`,
        }
      );

      // Record purchase
      const purchaseResult = await client.query(
        `INSERT INTO avatar_purchases (
          listing_id, avatar_id, buyer_id, seller_id, credits_spent, idempotency_key
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id`,
        [
          listing.id,
          listing.avatar_id,
          buyerId,
          listing.seller_id,
          listing.price_credits,
          idempotencyKey || null,
        ]
      );

      // Update listing stats
      await client.query(
        `UPDATE avatar_listings 
         SET total_sales = total_sales + 1, status = 'sold', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [listing.id]
      );

      logger.info('Avatar purchase completed', {
        purchaseId: purchaseResult.rows[0].id,
        listingId,
        buyerId,
        sellerId: listing.seller_id,
        priceCredits: listing.price_credits,
      });

      return {
        purchaseId: purchaseResult.rows[0].id,
        buyerWallet: creditResult.buyerWallet,
        sellerWallet: creditResult.sellerWallet,
      };
    });
  }

  /**
   * Get creator statistics
   */
  static async getCreatorStats(userId: string): Promise<CreatorStats> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    // Get listing stats
    const listingStats = await pool.query(
      `SELECT 
        COUNT(*) as total_listings,
        COALESCE(SUM(total_sales), 0)::int as total_sales,
        COALESCE(SUM(total_sales * price_credits), 0)::int as total_revenue,
        COALESCE(AVG(price_credits), 0)::int as avg_price
       FROM avatar_listings
       WHERE seller_id = $1`,
      [userId]
    );

    // Get avatar count
    const avatarCount = await pool.query(
      `SELECT COUNT(*) as count
       FROM avatar_forge_requests
       WHERE user_id = $1 AND deleted_at IS NULL AND status = 'completed'`,
      [userId]
    );

    const stats = listingStats.rows[0];
    const avatarCountResult = avatarCount.rows[0];

    return {
      userId,
      totalListings: parseInt(stats.total_listings, 10),
      totalSales: parseInt(stats.total_sales, 10),
      totalRevenue: parseInt(stats.total_revenue, 10),
      averagePrice: Math.round(parseFloat(stats.avg_price)),
      avatarCount: parseInt(avatarCountResult.count, 10),
    };
  }

  /**
   * Get top creators
   */
  static async getTopCreators(limit: number = 10): Promise<Array<CreatorStats & { seller_handle?: string | null }>> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    const result = await pool.query(
      `SELECT 
        al.seller_id as user_id,
        al.seller_handle,
        COUNT(DISTINCT al.id) as total_listings,
        COALESCE(SUM(al.total_sales), 0)::int as total_sales,
        COALESCE(SUM(al.total_sales * al.price_credits), 0)::int as total_revenue,
        COALESCE(AVG(al.price_credits), 0)::int as avg_price,
        COUNT(DISTINCT afr.id) as avatar_count
       FROM avatar_listings al
       LEFT JOIN avatar_forge_requests afr ON afr.user_id = al.seller_id AND afr.deleted_at IS NULL AND afr.status = 'completed'
       WHERE al.status = 'active' OR al.status = 'sold'
       GROUP BY al.seller_id, al.seller_handle
       ORDER BY total_revenue DESC, total_sales DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows.map((row) => ({
      userId: row.user_id,
      totalListings: parseInt(row.total_listings, 10),
      totalSales: parseInt(row.total_sales, 10),
      totalRevenue: parseInt(row.total_revenue, 10),
      averagePrice: Math.round(parseFloat(row.avg_price)),
      avatarCount: parseInt(row.avatar_count, 10),
      seller_handle: row.seller_handle,
    }));
  }
}

