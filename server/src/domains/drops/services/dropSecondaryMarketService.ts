/**
 * Drop Secondary Market Service
 * Handles listing owned tokens for sale (like OpenSea)
 * Enables users to resell their owned drops
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropOwnershipService } from './dropOwnershipService';
import { DropActivityService } from './dropActivityService';
import { PurchaseService } from '../../marketplace/services/purchaseService';
import { SecondaryListing, SecondaryMarketQueryOptions } from '../types';
import { withTransaction, getDatabasePool } from '../utils/database';
import { QueryBuilder } from '../utils/queryBuilder';
import { withServiceErrorHandling, parseCount } from '../utils/serviceHelpers';
import { SECONDARY_LISTING_WITH_OWNERSHIP, WHERE_ACTIVE_LISTING_BY_OWNERSHIP, WHERE_ACTIVE_LISTING_BY_ID } from '../utils/queryTemplates';
import { mapSecondaryListingWithOwnership, mapSecondaryListing } from '../utils/resultMappers';
import { verifyOwnership, transferOwnership, processCreditTransfer, updateListingStatus } from '../utils/transactionHelpers';
import { verifyTokenOwnership, verifyListingOwnership, verifyListingIsActive, verifyNotSelfPurchase, getActiveListing, checkActiveListing } from '../utils/businessRules';
import { validatePrice, validatePagination } from '../validators/dropValidators';
import { ERROR_MESSAGES, LISTING_STATUS, QUERY_FRAGMENTS, TRANSFER_TYPE, ACTIVITY_TYPE } from '../constants';

// Re-export types for backward compatibility
export type { SecondaryListing };

/**
 * Service for secondary market listings
 */
export class DropSecondaryMarketService {
  /**
   * List an owned token for sale
   */
  static async listForSale(
    tokenId: string,
    sellerId: string,
    priceCredits: number
  ): Promise<SecondaryListing> {
    validatePrice(priceCredits);

    return withTransaction(async (client) => {
      // Verify ownership using centralized business rule
      await verifyTokenOwnership(tokenId, sellerId);

      // Check for existing active listing using centralized helper
      const hasActiveListing = await checkActiveListing(client, tokenId);
      if (hasActiveListing) {
        throw new BadRequestError(ERROR_MESSAGES.TOKEN_ALREADY_LISTED);
      }

      // Create listing
      const listingResult = await client.query<SecondaryListing>(
        `
          INSERT INTO drop_ownership_listings (
            ownership_id, seller_id, price_credits, status
          ) VALUES ($1, $2, $3, $4)
          RETURNING *
        `,
        [tokenId, sellerId, priceCredits, LISTING_STATUS.ACTIVE]
      );

      const listing = listingResult.rows[0];

      // Log activity
      await DropActivityService.logActivity(client, {
        ownershipId: tokenId,
        activityType: ACTIVITY_TYPE.LIST,
        actorId: sellerId,
        price: priceCredits,
        metadata: {
          listingId: listing.id,
        },
      });

      logger.info(`Listed token ${tokenId} for sale at ${priceCredits} credits`);

      return listing;
    });
  }

  /**
   * Cancel a listing
   */
  static async cancelListing(
    listingId: string,
    userId: string
  ): Promise<void> {
    return withTransaction(async (client) => {
      // Verify listing ownership using centralized business rule
      const listing = await verifyListingOwnership(client, listingId, userId);
      
      // Verify listing is active using centralized business rule
      verifyListingIsActive(listing.status);

      // Log activity
      await DropActivityService.logActivity(client, {
        ownershipId: listing.ownershipId,
        activityType: ACTIVITY_TYPE.CANCEL,
        actorId: userId,
        metadata: {
          listingId,
        },
      });

      // Update listing status using centralized helper
      await updateListingStatus(client, listingId, LISTING_STATUS.CANCELLED);

      logger.info(`Cancelled listing ${listingId}`);
    });
  }

  /**
   * Purchase a listed token
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string
  ): Promise<{
    listing: SecondaryListing;
    purchase: any;
  }> {
    return withTransaction(async (client) => {
      // Get active listing using centralized helper
      const listing = await getActiveListing(client, listingId);

      // Verify not self-purchase using centralized business rule
      verifyNotSelfPurchase(listing.seller_id, buyerId);

      // Verify ownership exists using centralized business rule
      await verifyTokenOwnership(listing.ownership_id, listing.seller_id);

      // Process credit transfer (debit buyer, credit seller)
      await processCreditTransfer(
        client,
        buyerId,
        listing.seller_id,
        listing.price_credits,
        `Purchased token ${listing.ownership_id} for ${listing.price_credits} credits`
      );

      // Transfer ownership (includes transfer record and activity log)
      await transferOwnership(
        client,
        listing.ownership_id,
        listing.seller_id,
        buyerId,
        TRANSFER_TYPE.SALE,
        listing.price_credits
      );

      // Update listing status using centralized helper
      await updateListingStatus(client, listingId, LISTING_STATUS.SOLD, buyerId);

      // Get updated listing
      const updatedListingResult = await client.query<{
        id: string;
        ownership_id: string;
        seller_id: string;
        price_credits: number;
        status: string;
        created_at: Date;
        updated_at: Date;
        ended_at: Date | null;
        buyer_id: string | null;
        purchase_transaction_id: string | null;
      }>(
        `
          SELECT *
          FROM drop_ownership_listings
          WHERE id = $1
        `,
        [listingId]
      );

      const updatedListing = mapSecondaryListing(updatedListingResult.rows[0]);

      logger.info(`Purchased token ${listing.ownership_id} from listing ${listingId}`);

      return {
        listing: updatedListing,
        purchase: {
          id: listingId,
          buyerId,
          sellerId: listing.seller_id,
          priceCredits: listing.price_credits,
        },
      };
    });
  }

  /**
   * Get active listings
   */
  static async getActiveListings(options?: SecondaryMarketQueryOptions): Promise<{
    listings: Array<SecondaryListing & { ownership: any }>;
    total: number;
  }> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
      const { limit, offset } = validatePagination(options);

      // Build WHERE clause using QueryBuilder
      const builder = QueryBuilder.create()
        .equals("dol.status", LISTING_STATUS.ACTIVE)
        .equals('dol.id', options?.listingId, true)
        .equals('dol.seller_id', options?.sellerId, true)
        .gte('dol.price_credits', options?.minPrice, true)
        .lte('dol.price_credits', options?.maxPrice, true);

      const whereClause = builder.buildWhere();
      const params = builder.getParams();

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_listings dol
          ${whereClause}
        `,
        params
      );

      const total = parseCount(countResult.rows);

      // Get listings with ownership details
      const result = await pool.query<{
        id: string;
        ownership_id: string;
        seller_id: string;
        price_credits: number;
        status: string;
        created_at: Date;
        updated_at: Date;
        ended_at: Date | null;
        buyer_id: string | null;
        purchase_transaction_id: string | null;
        ownership: string;
      }>(
        `
          SELECT 
            dol.id,
            dol.ownership_id,
            dol.seller_id,
            dol.price_credits,
            dol.status,
            dol.created_at,
            dol.updated_at,
            dol.ended_at,
            dol.buyer_id,
            dol.purchase_transaction_id,
            json_build_object(
              'id', do.id,
              'tokenNumber', do.token_number,
              'listingId', do.listing_id,
              'designSetId', do.design_set_id,
              'ownerId', do.owner_id,
              'acquiredAt', do.acquired_at,
              'purchasePrice', do.purchase_price
            ) as ownership
          FROM drop_ownership_listings dol
          INNER JOIN drop_ownership do ON dol.ownership_id = do.id
          WHERE ${whereClause}
          ${QUERY_FRAGMENTS.ORDER_BY.LISTING_CREATED_DESC}
          LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `,
        [...params, limit, offset]
      );

      const listings = result.rows.map(mapSecondaryListingWithOwnership);

      return { listings, total };
    }, { operation: 'get active listings' });
  }

  /**
   * Get floor price for a drop collection
   */
  static async getFloorPrice(listingId: string): Promise<number | null> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();

      const builder = QueryBuilder.create()
        .equals('do.listing_id', listingId)
        .equals('dol.status', LISTING_STATUS.ACTIVE);

      const result = await pool.query<{ floor_price: number | null }>(
        `
          SELECT MIN(dol.price_credits) as floor_price
          FROM drop_ownership_listings dol
          INNER JOIN drop_ownership do ON dol.ownership_id = do.id
          ${builder.buildWhere()}
        `,
        builder.getParams()
      );

      return result.rows[0]?.floor_price || null;
    }, { operation: 'get floor price', listingId }).catch(() => null);
  }
}

