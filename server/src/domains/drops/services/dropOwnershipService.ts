/**
 * Drop Ownership Service
 * Manages NFT-style ownership tracking for drops
 * Each purchase creates a unique ownership token (like NFT token IDs)
 */

import { PoolClient } from 'pg';
import { InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropActivityService } from './dropActivityService';
import { DropOwnershipToken, DropOwnershipWithListing, PaginationOptions } from '../types';
import { getDatabasePool, parseJsonData } from '../utils/database';
import { QueryBuilder } from '../utils/queryBuilder';
import { withServiceErrorHandling, parseCount } from '../utils/serviceHelpers';
import { validatePagination } from '../validators/dropValidators';
import { OWNERSHIP_TOKEN_WITH_DETAILS, OWNERSHIP_TOKEN_GROUP_BY } from '../utils/queryTemplates';
import { mapOwnershipTokenWithDetails } from '../utils/resultMappers';
import { PAGINATION, QUERY_FRAGMENTS } from '../constants';

// Re-export types for backward compatibility
export type { DropOwnershipToken, DropOwnershipWithListing };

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
      // Check if there are pre-generated avatars available
      const generatedAvatarResult = await client.query<{
        id: string;
        token_number: number;
        traits: any;
        rarity: string;
        rarity_score: number | null;
        avatar_image_url: string;
      }>(
        `
          SELECT id, token_number, traits, rarity, rarity_score, avatar_image_url
          FROM drop_generated_avatars
          WHERE listing_id = $1 
            AND assigned_to_token_id IS NULL
          ORDER BY token_number ASC
          LIMIT 1
          FOR UPDATE SKIP LOCKED
        `,
        [listingId]
      );

      let tokenNumber: number;
      let generatedAvatarId: string | null = null;

      if (generatedAvatarResult.rows.length > 0) {
        // Use pre-generated avatar
        const generatedAvatar = generatedAvatarResult.rows[0];
        tokenNumber = generatedAvatar.token_number;
        generatedAvatarId = generatedAvatar.id;
        
        logger.info(`Assigning pre-generated avatar #${tokenNumber} for listing ${listingId}`, {
          listingId,
          tokenNumber,
          generatedAvatarId,
        });
      } else {
        // Fallback: Get the next token number for this listing (legacy behavior)
        const tokenNumberResult = await client.query<{ max_token: number | null }>(
          `
            SELECT COALESCE(MAX(token_number), 0) as max_token
            FROM drop_ownership
            WHERE listing_id = $1
          `,
          [listingId]
        );

        tokenNumber = (tokenNumberResult.rows[0]?.max_token || 0) + 1;
        
        logger.info(`Creating new token #${tokenNumber} for listing ${listingId} (no pre-generated avatar)`, {
          listingId,
          tokenNumber,
        });
      }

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
        [listingId, designSetId, ownerId, purchaseId, tokenNumber, purchasePrice]
      );

      if (result.rows.length === 0) {
        throw new InternalServerError('Failed to create ownership token');
      }

      const token = result.rows[0];

      // If we used a pre-generated avatar, mark it as assigned
      if (generatedAvatarId) {
        await client.query(
          `
            UPDATE drop_generated_avatars
            SET assigned_to_token_id = $1
            WHERE id = $2
          `,
          [token.id, generatedAvatarId]
        );
        
        logger.info(`Marked generated avatar as assigned`, {
          generatedAvatarId,
          tokenId: token.id,
        });
      }

      // Log mint activity
      await DropActivityService.logActivity(client, {
        ownershipId: token.id,
        activityType: 'mint',
        actorId: ownerId,
        price: purchasePrice,
        metadata: {
          tokenNumber,
          listingId,
          purchaseId,
          fromGeneratedAvatar: generatedAvatarId !== null,
        },
      });

      logger.info(`Created drop ownership token #${tokenNumber} for listing ${listingId}`, {
        tokenId: token.id,
        ownerId,
        purchaseId,
        fromGeneratedAvatar: generatedAvatarId !== null,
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
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
      const { limit, offset } = validatePagination(options);

      // Build WHERE clause using QueryBuilder
      const builder = QueryBuilder.create()
        .equals('do.owner_id', userId)
        .equals('ml.drop_collection_name', options?.collectionName, true)
        .equals('ml.drop_rarity', options?.rarity, true)
        .equals('do.listing_id', options?.listingId, true);

      const whereClause = builder.buildWhere();
      const params = builder.getParams();

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          ${whereClause}
        `,
        params
      );

      const total = parseCount(countResult.rows);

      // Get tokens with listing details and designs
      const tokensResult = await pool.query<DropOwnershipWithListing & { designs: any }>(
        `
          ${OWNERSHIP_TOKEN_WITH_DETAILS}
          ${whereClause}
          ${OWNERSHIP_TOKEN_GROUP_BY}
          ${QUERY_FRAGMENTS.ORDER_BY.ACQUIRED_DESC}
          LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `,
        [...params, limit, offset]
      );

      // Map results using centralized mapper
      const tokens = tokensResult.rows.map(mapOwnershipTokenWithDetails);

      return { tokens, total };
    }, { operation: 'get user collection', userId });
  }

  /**
   * Get ownership token by ID
   */
  static async getOwnershipToken(tokenId: string): Promise<DropOwnershipWithListing | null> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();

      const result = await pool.query<DropOwnershipWithListing & { designs: any }>(
        `
          ${OWNERSHIP_TOKEN_WITH_DETAILS}
          WHERE do.id = $1
          ${OWNERSHIP_TOKEN_GROUP_BY}
        `,
        [tokenId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapOwnershipTokenWithDetails(result.rows[0]);
    }, { operation: 'get ownership token', tokenId });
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
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
      const { limit, offset } = validatePagination(options);

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE listing_id = $1
        `,
        [listingId]
      );

      const total = parseCount(countResult.rows);

      // Get tokens
      const result = await pool.query<DropOwnershipToken>(
        `
          SELECT *
          FROM drop_ownership
          WHERE listing_id = $1
          ${QUERY_FRAGMENTS.ORDER_BY.TOKEN_NUMBER_ASC}
          LIMIT $2 OFFSET $3
        `,
        [listingId, limit, offset]
      );

      return { tokens: result.rows, total };
    }, { operation: 'get drop tokens', listingId });
  }

  /**
   * Check if user owns a specific drop
   */
  static async checkOwnership(userId: string, listingId: string): Promise<boolean> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();

      const result = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership
          WHERE owner_id = $1 AND listing_id = $2
        `,
        [userId, listingId]
      );

      return parseCount(result.rows) > 0;
    }, { operation: 'check ownership', userId, listingId }).catch(() => false);
  }

  /**
   * Get collection statistics for a user
   */
  static async getCollectionStats(userId: string): Promise<{
    totalTokens: number;
    totalCollections: number;
    rarityBreakdown: Record<string, number>;
  }> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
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
    }, { operation: 'get collection stats', userId });
  }
}

// Remove legacy import

