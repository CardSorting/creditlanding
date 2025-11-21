/**
 * Drop Ownership Service
 * Manages NFT-style ownership tracking for drops
 * Each purchase creates a unique ownership token (like NFT token IDs)
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropActivityService } from './dropActivityService';

export interface DropOwnershipToken {
  id: string;
  listingId: string;
  designSetId: string;
  ownerId: string;
  purchaseId: string;
  tokenNumber: number;
  acquiredAt: Date;
  purchasePrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DropOwnershipWithListing extends DropOwnershipToken {
  listing: {
    id: string;
    title: string;
    description?: string | null;
    sellerId: string;
    sellerHandle?: string | null;
    priceCredits: number;
    dropCollectionName?: string | null;
    dropRarity?: string | null;
    dropTraits?: any | null;
    dropStatus?: string | null;
    createdAt: Date;
  };
}

/**
 * Service for managing drop ownership (NFT-style tokens)
 */
export class DropOwnershipService {
  /**
   * Create an ownership token when a drop is purchased
   * This is called automatically during purchase flow
   */
  static async createOwnershipToken(
    client: PoolClient,
    purchaseId: string,
    listingId: string,
    designSetId: string,
    ownerId: string,
    purchasePrice: number
  ): Promise<DropOwnershipToken> {
    try {
      // Get the next token number for this listing
      const tokenNumberResult = await client.query<{ max_token: number | null }>(
        `
          SELECT COALESCE(MAX(token_number), 0) as max_token
          FROM drop_ownership
          WHERE listing_id = $1
        `,
        [listingId]
      );

      const nextTokenNumber = (tokenNumberResult.rows[0]?.max_token || 0) + 1;

      // Create the ownership token
      const result = await client.query<DropOwnershipToken>(
        `
          INSERT INTO drop_ownership (
            listing_id,
            design_set_id,
            owner_id,
            purchase_id,
            token_number,
            purchase_price,
            acquired_at
          ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
          RETURNING *
        `,
        [listingId, designSetId, ownerId, purchaseId, nextTokenNumber, purchasePrice]
      );

      if (result.rows.length === 0) {
        throw new InternalServerError('Failed to create ownership token');
      }

      const token = result.rows[0];

      // Log mint activity
      await DropActivityService.logActivity(client, {
        ownershipId: token.id,
        activityType: 'mint',
        actorId: ownerId,
        price: purchasePrice,
        metadata: {
          tokenNumber: nextTokenNumber,
          listingId,
          purchaseId,
        },
      });

      logger.info(`Created drop ownership token #${nextTokenNumber} for listing ${listingId}`, {
        tokenId: token.id,
        ownerId,
        purchaseId,
      });

      return token;
    } catch (error: any) {
      logger.error('Failed to create ownership token', {
        error: error?.message,
        purchaseId,
        listingId,
        ownerId,
      });
      throw new InternalServerError('Failed to create ownership token');
    }
  }

  /**
   * Get user's collection of owned drops (wallet view)
   */
  static async getUserCollection(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
      collectionName?: string;
      rarity?: string;
      listingId?: string;
    }
  ): Promise<{
    tokens: DropOwnershipWithListing[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      // Build WHERE clause
      const conditions: string[] = ['do.owner_id = $1'];
      const params: any[] = [userId];
      let paramIndex = 2;

      if (options?.collectionName) {
        conditions.push(`ml.drop_collection_name = $${paramIndex}`);
        params.push(options.collectionName);
        paramIndex++;
      }

      if (options?.rarity) {
        conditions.push(`ml.drop_rarity = $${paramIndex}`);
        params.push(options.rarity);
        paramIndex++;
      }

      if (options?.listingId) {
        conditions.push(`do.listing_id = $${paramIndex}`);
        params.push(options.listingId);
        paramIndex++;
      }

      const whereClause = conditions.join(' AND ');

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE ${whereClause}
        `,
        params
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get tokens with listing details and designs
      const tokensResult = await pool.query<DropOwnershipWithListing & { designs: any }>(
        `
          SELECT 
            do.id,
            do.listing_id as "listingId",
            do.design_set_id as "designSetId",
            do.owner_id as "ownerId",
            do.purchase_id as "purchaseId",
            do.token_number as "tokenNumber",
            do.acquired_at as "acquiredAt",
            do.purchase_price as "purchasePrice",
            do.created_at as "createdAt",
            do.updated_at as "updatedAt",
            json_build_object(
              'id', ml.id,
              'title', ml.title,
              'description', ml.description,
              'sellerId', ml.seller_id,
              'sellerHandle', ml.seller_handle,
              'priceCredits', ml.price_credits,
              'dropCollectionName', ml.drop_collection_name,
              'dropRarity', ml.drop_rarity,
              'dropTraits', ml.drop_traits,
              'dropStatus', ml.drop_status,
              'createdAt', ml.created_at
            ) as listing,
            COALESCE(
              json_agg(
                DISTINCT jsonb_build_object(
                  'id', ud.id,
                  'name', ud.name,
                  'variant_type', ud.variant_type,
                  'image_data_url', ud.image_data_url
                ) ORDER BY ud.created_at
              ) FILTER (WHERE ud.id IS NOT NULL),
              '[]'::json
            ) as designs
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          LEFT JOIN user_designs ud ON ud.design_set_id = do.design_set_id AND ud.deleted_at IS NULL
          WHERE ${whereClause}
          GROUP BY do.id, do.listing_id, do.design_set_id, do.owner_id, do.purchase_id, 
                   do.token_number, do.acquired_at, do.purchase_price, do.created_at, do.updated_at,
                   ml.id, ml.title, ml.description, ml.seller_id, ml.seller_handle, 
                   ml.price_credits, ml.drop_collection_name, ml.drop_rarity, ml.drop_traits, 
                   ml.drop_status, ml.created_at
          ORDER BY do.acquired_at DESC
          LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `,
        [...params, limit, offset]
      );

      // Parse JSON listing field and designs
      const tokens = tokensResult.rows.map(row => {
        const parsedListing = typeof row.listing === 'string' ? JSON.parse(row.listing) : row.listing;
        const parsedDesigns = typeof row.designs === 'string' ? JSON.parse(row.designs) : (row.designs || []);
        return {
          ...row,
          listing: {
            ...parsedListing,
            designs: parsedDesigns,
          },
        };
      });

      return { tokens, total };
    } catch (error: any) {
      logger.error('Failed to get user collection', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to retrieve collection');
    }
  }

  /**
   * Get ownership token by ID
   */
  static async getOwnershipToken(tokenId: string): Promise<DropOwnershipWithListing | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const result = await pool.query<DropOwnershipWithListing & { designs: any }>(
        `
          SELECT 
            do.id,
            do.listing_id as "listingId",
            do.design_set_id as "designSetId",
            do.owner_id as "ownerId",
            do.purchase_id as "purchaseId",
            do.token_number as "tokenNumber",
            do.acquired_at as "acquiredAt",
            do.purchase_price as "purchasePrice",
            do.created_at as "createdAt",
            do.updated_at as "updatedAt",
            json_build_object(
              'id', ml.id,
              'title', ml.title,
              'description', ml.description,
              'sellerId', ml.seller_id,
              'sellerHandle', ml.seller_handle,
              'priceCredits', ml.price_credits,
              'dropCollectionName', ml.drop_collection_name,
              'dropRarity', ml.drop_rarity,
              'dropTraits', ml.drop_traits,
              'dropStatus', ml.drop_status,
              'createdAt', ml.created_at
            ) as listing,
            COALESCE(
              json_agg(
                DISTINCT jsonb_build_object(
                  'id', ud.id,
                  'name', ud.name,
                  'variant_type', ud.variant_type,
                  'image_data_url', ud.image_data_url
                ) ORDER BY ud.created_at
              ) FILTER (WHERE ud.id IS NOT NULL),
              '[]'::json
            ) as designs
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          LEFT JOIN user_designs ud ON ud.design_set_id = do.design_set_id AND ud.deleted_at IS NULL
          WHERE do.id = $1
          GROUP BY do.id, do.listing_id, do.design_set_id, do.owner_id, do.purchase_id, 
                   do.token_number, do.acquired_at, do.purchase_price, do.created_at, do.updated_at,
                   ml.id, ml.title, ml.description, ml.seller_id, ml.seller_handle, 
                   ml.price_credits, ml.drop_collection_name, ml.drop_rarity, ml.drop_traits, 
                   ml.drop_status, ml.created_at
        `,
        [tokenId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      const parsedListing = typeof row.listing === 'string' ? JSON.parse(row.listing) : row.listing;
      const parsedDesigns = typeof row.designs === 'string' ? JSON.parse(row.designs) : (row.designs || []);
      return {
        ...row,
        listing: {
          ...parsedListing,
          designs: parsedDesigns,
        },
      };
    } catch (error: any) {
      logger.error('Failed to get ownership token', {
        error: error?.message,
        tokenId,
      });
      throw new InternalServerError('Failed to retrieve ownership token');
    }
  }

  /**
   * Get all tokens for a specific drop listing
   */
  static async getDropTokens(
    listingId: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    tokens: DropOwnershipToken[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 100;
    const offset = options?.offset || 0;

    try {
      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE listing_id = $1
        `,
        [listingId]
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get tokens
      const result = await pool.query<DropOwnershipToken>(
        `
          SELECT *
          FROM drop_ownership
          WHERE listing_id = $1
          ORDER BY token_number ASC
          LIMIT $2 OFFSET $3
        `,
        [listingId, limit, offset]
      );

      return { tokens: result.rows, total };
    } catch (error: any) {
      logger.error('Failed to get drop tokens', {
        error: error?.message,
        listingId,
      });
      throw new InternalServerError('Failed to retrieve drop tokens');
    }
  }

  /**
   * Check if user owns a specific drop
   */
  static async checkOwnership(userId: string, listingId: string): Promise<boolean> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const result = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE owner_id = $1 AND listing_id = $2
        `,
        [userId, listingId]
      );

      return parseInt(result.rows[0]?.count || '0', 10) > 0;
    } catch (error: any) {
      logger.error('Failed to check ownership', {
        error: error?.message,
        userId,
        listingId,
      });
      return false;
    }
  }

  /**
   * Get collection statistics for a user
   */
  static async getCollectionStats(userId: string): Promise<{
    totalTokens: number;
    totalCollections: number;
    rarityBreakdown: Record<string, number>;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Get total tokens
      const totalResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE owner_id = $1
        `,
        [userId]
      );

      const totalTokens = parseInt(totalResult.rows[0]?.count || '0', 10);

      // Get unique collections
      const collectionsResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(DISTINCT ml.drop_collection_name) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.owner_id = $1 AND ml.drop_collection_name IS NOT NULL
        `,
        [userId]
      );

      const totalCollections = parseInt(collectionsResult.rows[0]?.count || '0', 10);

      // Get rarity breakdown
      const rarityResult = await pool.query<{ rarity: string | null; count: string }>(
        `
          SELECT ml.drop_rarity as rarity, COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.owner_id = $1
          GROUP BY ml.drop_rarity
        `,
        [userId]
      );

      const rarityBreakdown: Record<string, number> = {};
      rarityResult.rows.forEach(row => {
        const rarity = row.rarity || 'unknown';
        rarityBreakdown[rarity] = parseInt(row.count, 10);
      });

      return {
        totalTokens,
        totalCollections,
        rarityBreakdown,
      };
    } catch (error: any) {
      logger.error('Failed to get collection stats', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to retrieve collection statistics');
    }
  }
}

