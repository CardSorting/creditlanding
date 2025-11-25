/**
 * Secondary Marketplace Service
 * Handles listing owned tokens for sale and purchasing secondary listings
 */

import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { withTransaction, getDatabasePool } from '../utils/database';
import { DropOwnershipService } from './dropOwnershipService';
import { CreditOperations } from '../../credits/services/creditOperations';

export interface SecondaryListing {
  id: string;
  ownershipId: string;
  sellerId: string;
  priceCredits: number;
  status: 'active' | 'sold' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  endedAt: Date | null;
  buyerId: string | null;
  purchaseTransactionId: string | null;
  ownership?: {
    id: string;
    tokenNumber: number;
    listingId: string;
    designSetId: string;
    ownerId: string;
    acquiredAt: Date;
    purchasePrice: number;
  };
}

export interface SecondaryListingQueryOptions {
  limit?: number;
  offset?: number;
  status?: 'active' | 'sold' | 'cancelled';
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}

/**
 * Service for managing secondary marketplace listings
 */
export class SecondaryMarketplaceService {
  /**
   * List a token for sale on the secondary marketplace
   */
  static async createListing(
    tokenId: string,
    sellerId: string,
    priceCredits: number
  ): Promise<SecondaryListing> {
    if (!priceCredits || priceCredits <= 0) {
      throw new BadRequestError('Valid priceCredits is required');
    }

    return withTransaction(async (client) => {
      // Verify ownership
      const ownership = await DropOwnershipService.getOwnershipToken(tokenId);
      if (!ownership) {
        throw new NotFoundError('Token not found');
      }
      if (ownership.ownerId !== sellerId) {
        throw new UnauthorizedError('You do not own this token');
      }

      // Check if there's already an active listing for this token
      const existingListing = await client.query<{ id: string }>(
        `SELECT id FROM drop_ownership_listings 
         WHERE ownership_id = $1 AND status = 'active'`,
        [tokenId]
      );

      if (existingListing.rows.length > 0) {
        throw new BadRequestError('This token is already listed for sale');
      }

      // Create the listing
      const result = await client.query<SecondaryListing>(
        `INSERT INTO drop_ownership_listings (
          ownership_id,
          seller_id,
          price_credits,
          status
        ) VALUES ($1, $2, $3, 'active')
        RETURNING *`,
        [tokenId, sellerId, priceCredits]
      );

      logger.info('Secondary listing created', {
        listingId: result.rows[0].id,
        tokenId,
        sellerId,
        priceCredits,
      });

      return this.mapListing(result.rows[0], ownership);
    });
  }

  /**
   * Purchase a secondary marketplace listing
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string
  ): Promise<{ listing: SecondaryListing; ownership: { id: string; ownerId: string; tokenNumber: number; listingId: string; designSetId: string; acquiredAt: Date; purchasePrice: number } }> {
    return withTransaction(async (client) => {
      // Get the listing
      const listingResult = await client.query<{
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
        `SELECT * FROM drop_ownership_listings 
         WHERE id = $1 FOR UPDATE`,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingResult.rows[0];

      // Validate listing is active
      if (listing.status !== 'active') {
        throw new BadRequestError('Listing is not available for purchase');
      }

      // Prevent self-purchase
      if (listing.seller_id === buyerId) {
        throw new BadRequestError('Cannot purchase your own listing');
      }

      // Get ownership token
      const ownership = await DropOwnershipService.getOwnershipToken(listing.ownership_id);
      if (!ownership) {
        throw new NotFoundError('Ownership token not found');
      }

      // Verify seller still owns the token
      if (ownership.ownerId !== listing.seller_id) {
        throw new BadRequestError('Seller no longer owns this token');
      }

      // Process credit transfer
      await CreditOperations.processPurchase({
        buyerId,
        sellerId: listing.seller_id,
        amount: listing.price_credits,
        listingId: ownership.listingId,
        listingTitle: `Token #${ownership.tokenNumber}`,
        description: `Secondary marketplace purchase: Token #${ownership.tokenNumber}`,
      });

      // Update listing status
      const updateResult = await client.query<SecondaryListing>(
        `UPDATE drop_ownership_listings 
         SET status = 'sold',
             buyer_id = $1,
             ended_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [buyerId, listingId]
      );

      // Transfer ownership
      await client.query(
        `UPDATE drop_ownership 
         SET owner_id = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [buyerId, listing.ownership_id]
      );

      logger.info('Secondary listing purchased', {
        listingId,
        buyerId,
        sellerId: listing.seller_id,
        priceCredits: listing.price_credits,
      });

      // Get updated ownership after transfer
      const updatedOwnership = await DropOwnershipService.getOwnershipToken(listing.ownership_id);
      if (!updatedOwnership) {
        throw new NotFoundError('Ownership token not found after transfer');
      }

      return {
        listing: this.mapListing(updateResult.rows[0], updatedOwnership),
        ownership: {
          id: updatedOwnership.id,
          ownerId: updatedOwnership.ownerId,
          tokenNumber: updatedOwnership.tokenNumber,
          listingId: updatedOwnership.listingId,
          designSetId: updatedOwnership.designSetId,
          acquiredAt: updatedOwnership.acquiredAt,
          purchasePrice: updatedOwnership.purchasePrice,
        },
      };
    });
  }

  /**
   * Cancel a secondary marketplace listing
   */
  static async cancelListing(
    listingId: string,
    userId: string
  ): Promise<SecondaryListing> {
    return withTransaction(async (client) => {
      // Get the listing
      const listingResult = await client.query<{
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
        `SELECT * FROM drop_ownership_listings 
         WHERE id = $1 FOR UPDATE`,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingResult.rows[0];

      // Verify ownership
      if (listing.seller_id !== userId) {
        throw new UnauthorizedError('You do not own this listing');
      }

      // Can only cancel active listings
      if (listing.status !== 'active') {
        throw new BadRequestError('Can only cancel active listings');
      }

      // Update listing status
      const updateResult = await client.query<SecondaryListing>(
        `UPDATE drop_ownership_listings 
         SET status = 'cancelled',
             ended_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING *`,
        [listingId]
      );

      logger.info('Secondary listing cancelled', {
        listingId,
        userId,
      });

      const ownership = await DropOwnershipService.getOwnershipToken(listing.ownership_id);
      return this.mapListing(updateResult.rows[0], ownership || undefined);
    });
  }

  /**
   * Get secondary marketplace listings with filters
   */
  static async getListings(
    options: SecondaryListingQueryOptions = {}
  ): Promise<{ listings: SecondaryListing[]; total: number }> {
    const pool = getDatabasePool();
    const {
      limit = 20,
      offset = 0,
      status = 'active',
      sellerId,
      minPrice,
      maxPrice,
    } = options;

    const conditions: string[] = [];
    const params: (string | number | undefined)[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`dol.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (sellerId) {
      conditions.push(`dol.seller_id = $${paramIndex}`);
      params.push(sellerId);
      paramIndex++;
    }

    if (minPrice !== undefined) {
      conditions.push(`dol.price_credits >= $${paramIndex}`);
      params.push(minPrice);
      paramIndex++;
    }

    if (maxPrice !== undefined) {
      conditions.push(`dol.price_credits <= $${paramIndex}`);
      params.push(maxPrice);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await pool.query<{ count: string }>(
      `SELECT COUNT(*) as count 
       FROM drop_ownership_listings dol
       ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0]?.count || '0', 10);

    // Get listings with ownership details
    const listingsResult = await pool.query<{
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
      ownership_id_2: string;
      token_number: number;
      listing_id: string;
      design_set_id: string;
      owner_id: string;
      acquired_at: Date;
      purchase_price: number;
    }>(
      `SELECT 
        dol.*,
        do.id as ownership_id_2,
        do.token_number,
        do.listing_id,
        do.design_set_id,
        do.owner_id,
        do.acquired_at,
        do.purchase_price
       FROM drop_ownership_listings dol
       INNER JOIN drop_ownership do ON dol.ownership_id = do.id
       ${whereClause}
       ORDER BY dol.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    const listings = listingsResult.rows.map((row) => {
      const listing: SecondaryListing = {
        id: row.id,
        ownershipId: row.ownership_id,
        sellerId: row.seller_id,
        priceCredits: row.price_credits,
        status: row.status as 'active' | 'sold' | 'cancelled',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        endedAt: row.ended_at,
        buyerId: row.buyer_id,
        purchaseTransactionId: row.purchase_transaction_id,
        ownership: {
          id: row.ownership_id_2,
          tokenNumber: row.token_number,
          listingId: row.listing_id,
          designSetId: row.design_set_id,
          ownerId: row.owner_id,
          acquiredAt: row.acquired_at,
          purchasePrice: row.purchase_price,
        },
      };
      return listing;
    });

    return { listings, total };
  }

  /**
   * Get floor price for a drop listing (lowest active secondary listing price)
   */
  static async getFloorPrice(listingId: string): Promise<number | null> {
    const pool = getDatabasePool();

    const result = await pool.query<{ min_price: number | null }>(
      `SELECT MIN(dol.price_credits) as min_price
       FROM drop_ownership_listings dol
       INNER JOIN drop_ownership do ON dol.ownership_id = do.id
       WHERE dol.status = 'active' AND do.listing_id = $1`,
      [listingId]
    );

    return result.rows[0]?.min_price || null;
  }

  /**
   * Map database row to SecondaryListing
   */
  private static mapListing(
    row: {
      id: string;
      ownership_id?: string;
      ownershipId?: string;
      seller_id?: string;
      sellerId?: string;
      price_credits?: number;
      priceCredits?: number;
      status: string;
      created_at?: Date;
      createdAt?: Date;
      updated_at?: Date;
      updatedAt?: Date;
      ended_at?: Date | null;
      endedAt?: Date | null;
      buyer_id?: string | null;
      buyerId?: string | null;
      purchase_transaction_id?: string | null;
      purchaseTransactionId?: string | null;
    },
    ownership?: {
      id: string;
      tokenNumber: number;
      listingId: string;
      designSetId: string;
      ownerId: string;
      acquiredAt: Date;
      purchasePrice: number;
    }
  ): SecondaryListing {
    const ownershipId = row.ownership_id || row.ownershipId;
    const sellerId = row.seller_id || row.sellerId;
    const priceCredits = row.price_credits || row.priceCredits;
    const createdAt = row.created_at || row.createdAt;
    const updatedAt = row.updated_at || row.updatedAt;
    const endedAt = row.ended_at !== undefined ? row.ended_at : row.endedAt;
    const buyerId = row.buyer_id !== undefined ? row.buyer_id : row.buyerId;
    const purchaseTransactionId = row.purchase_transaction_id !== undefined 
      ? row.purchase_transaction_id 
      : row.purchaseTransactionId;

    if (!ownershipId || !sellerId || priceCredits === undefined || !createdAt || !updatedAt) {
      throw new Error('Invalid listing data: missing required fields');
    }

    return {
      id: row.id,
      ownershipId,
      sellerId,
      priceCredits,
      status: row.status as 'active' | 'sold' | 'cancelled',
      createdAt,
      updatedAt,
      endedAt: endedAt || null,
      buyerId: buyerId || null,
      purchaseTransactionId: purchaseTransactionId || null,
      ownership: ownership
        ? {
            id: ownership.id,
            tokenNumber: ownership.tokenNumber,
            listingId: ownership.listingId,
            designSetId: ownership.designSetId,
            ownerId: ownership.ownerId,
            acquiredAt: ownership.acquiredAt,
            purchasePrice: ownership.purchasePrice,
          }
        : undefined,
    };
  }
}

