/**
 * Drop Secondary Market Service
 * Handles listing owned tokens for sale (like OpenSea)
 * Enables users to resell their owned drops
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropOwnershipService } from './dropOwnershipService';
import { DropActivityService } from './dropActivityService';
import { PurchaseService } from '../../marketplace/services/purchaseService';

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
}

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
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Verify ownership
      const ownership = await DropOwnershipService.getOwnershipToken(tokenId);
      if (!ownership) {
        throw new NotFoundError('Ownership token not found');
      }

      if (ownership.ownerId !== sellerId) {
        throw new UnauthorizedError('You do not own this token');
      }

      // Check for existing active listing
      const existingListing = await client.query<{ id: string }>(
        `
          SELECT id
          FROM drop_ownership_listings
          WHERE ownership_id = $1 AND status = 'active'
          FOR UPDATE
        `,
        [tokenId]
      );

      if (existingListing.rows.length > 0) {
        throw new BadRequestError('This token is already listed for sale');
      }

      // Validate price
      if (priceCredits <= 0) {
        throw new BadRequestError('Price must be greater than 0');
      }

      // Create listing
      const listingResult = await client.query<SecondaryListing>(
        `
          INSERT INTO drop_ownership_listings (
            ownership_id, seller_id, price_credits, status
          ) VALUES ($1, $2, $3, 'active')
          RETURNING *
        `,
        [tokenId, sellerId, priceCredits]
      );

      const listing = listingResult.rows[0];

      // Log activity
      await DropActivityService.logActivity(client, {
        ownershipId: tokenId,
        activityType: 'list',
        actorId: sellerId,
        price: priceCredits,
        metadata: {
          listingId: listing.id,
        },
      });

      await client.query('COMMIT');
      logger.info(`Listed token ${tokenId} for sale at ${priceCredits} credits`);

      return listing;
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to list token for sale', {
        error: error?.message,
        tokenId,
        sellerId,
        priceCredits,
      });
      throw error instanceof BadRequestError || error instanceof NotFoundError || error instanceof UnauthorizedError
        ? error
        : new InternalServerError('Failed to list token for sale');
    } finally {
      client.release();
    }
  }

  /**
   * Cancel a listing
   */
  static async cancelListing(
    listingId: string,
    userId: string
  ): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Verify listing ownership
      const listingResult = await client.query<{ ownership_id: string; seller_id: string; status: string }>(
        `
          SELECT ownership_id, seller_id, status
          FROM drop_ownership_listings
          WHERE id = $1
          FOR UPDATE
        `,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingResult.rows[0];

      if (listing.seller_id !== userId) {
        throw new UnauthorizedError('You do not own this listing');
      }

      if (listing.status !== 'active') {
        throw new BadRequestError('Only active listings can be cancelled');
      }

      // Cancel listing
      await client.query(
        `
          UPDATE drop_ownership_listings
          SET status = 'cancelled', ended_at = NOW(), updated_at = NOW()
          WHERE id = $1
        `,
        [listingId]
      );

      // Log activity
      await DropActivityService.logActivity(client, {
        ownershipId: listing.ownership_id,
        activityType: 'cancel',
        actorId: userId,
        metadata: {
          listingId,
        },
      });

      await client.query('COMMIT');
      logger.info(`Cancelled listing ${listingId}`);
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to cancel listing', {
        error: error?.message,
        listingId,
        userId,
      });
      throw error instanceof BadRequestError || error instanceof NotFoundError || error instanceof UnauthorizedError
        ? error
        : new InternalServerError('Failed to cancel listing');
    } finally {
      client.release();
    }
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
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Get listing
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
        `
          SELECT *
          FROM drop_ownership_listings
          WHERE id = $1 AND status = 'active'
          FOR UPDATE
        `,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found or not available');
      }

      const listing = listingResult.rows[0];

      if (listing.seller_id === buyerId) {
        throw new BadRequestError('You cannot purchase your own listing');
      }

      // Use existing purchase service to handle payment and transfer
      // This ensures consistency with marketplace purchases
      const ownership = await DropOwnershipService.getOwnershipToken(listing.ownership_id);
      if (!ownership) {
        throw new NotFoundError('Ownership token not found');
      }

      // Process purchase (this handles wallet transactions)
      // Note: We need to create a marketplace listing temporarily or use a different approach
      // For now, we'll handle the transfer directly
      const { WalletService } = await import('../../marketplace/services/walletService');
      const { CreditService } = await import('../../marketplace/services/creditService');

      // Check buyer wallet
      const buyerWallet = await WalletService.ensureWallet(buyerId, client);
      if (buyerWallet.balance < listing.price_credits) {
        throw new BadRequestError('Insufficient credits');
      }

      // Debit buyer
      await CreditService.adjustBalanceWithTransaction(
        client,
        buyerId,
        -listing.price_credits,
        {
          type: 'purchase_debit',
          description: `Purchased token ${listing.ownership_id} for ${listing.price_credits} credits`,
          counterpartyId: listing.seller_id,
        }
      );

      // Credit seller
      await CreditService.adjustBalanceWithTransaction(
        client,
        listing.seller_id,
        listing.price_credits,
        {
          type: 'sale_credit',
          description: `Sold token ${listing.ownership_id} for ${listing.price_credits} credits`,
          counterpartyId: buyerId,
        }
      );

      // Transfer ownership
      await client.query(
        `
          UPDATE drop_ownership
          SET owner_id = $1, updated_at = NOW()
          WHERE id = $2
        `,
        [buyerId, listing.ownership_id]
      );

      // Record transfer
      await client.query(
        `
          INSERT INTO drop_ownership_transfers (
            ownership_id, from_owner_id, to_owner_id, transfer_type, transfer_price
          ) VALUES ($1, $2, $3, 'sale', $4)
        `,
        [listing.ownership_id, listing.seller_id, buyerId, listing.price_credits]
      );

      // Update listing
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
          UPDATE drop_ownership_listings
          SET status = 'sold', buyer_id = $1, ended_at = NOW(), updated_at = NOW()
          WHERE id = $2
          RETURNING *
        `,
        [buyerId, listingId]
      );

      const updatedListingRow = updatedListingResult.rows[0];
      const updatedListing: SecondaryListing = {
        id: updatedListingRow.id,
        ownershipId: updatedListingRow.ownership_id,
        sellerId: updatedListingRow.seller_id,
        priceCredits: updatedListingRow.price_credits,
        status: updatedListingRow.status as 'active' | 'sold' | 'cancelled',
        createdAt: updatedListingRow.created_at,
        updatedAt: updatedListingRow.updated_at,
        endedAt: updatedListingRow.ended_at,
        buyerId: updatedListingRow.buyer_id,
        purchaseTransactionId: updatedListingRow.purchase_transaction_id,
      };

      // Log activities
      await DropActivityService.logActivity(client, {
        ownershipId: listing.ownership_id,
        activityType: 'sale',
        actorId: buyerId,
        relatedUserId: listing.seller_id,
        price: listing.price_credits,
        metadata: {
          listingId,
        },
      });

      await client.query('COMMIT');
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
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to purchase listing', {
        error: error?.message,
        listingId,
        buyerId,
      });
      throw error instanceof BadRequestError || error instanceof NotFoundError
        ? error
        : new InternalServerError('Failed to purchase listing');
    } finally {
      client.release();
    }
  }

  /**
   * Get active listings
   */
  static async getActiveListings(options?: {
    limit?: number;
    offset?: number;
    listingId?: string;
    sellerId?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<{
    listings: Array<SecondaryListing & { ownership: any }>;
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      const conditions: string[] = ["dol.status = 'active'"];
      const params: any[] = [];
      let paramIndex = 1;

      if (options?.listingId) {
        conditions.push(`dol.id = $${paramIndex}`);
        params.push(options.listingId);
        paramIndex++;
      }

      if (options?.sellerId) {
        conditions.push(`dol.seller_id = $${paramIndex}`);
        params.push(options.sellerId);
        paramIndex++;
      }

      if (options?.minPrice) {
        conditions.push(`dol.price_credits >= $${paramIndex}`);
        params.push(options.minPrice);
        paramIndex++;
      }

      if (options?.maxPrice) {
        conditions.push(`dol.price_credits <= $${paramIndex}`);
        params.push(options.maxPrice);
        paramIndex++;
      }

      const whereClause = conditions.join(' AND ');

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_listings dol
          WHERE ${whereClause}
        `,
        params
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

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
          ORDER BY dol.created_at DESC
          LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `,
        [...params, limit, offset]
      );

      const listings = result.rows.map(row => {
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
        };
        
        const ownership = typeof row.ownership === 'string' ? JSON.parse(row.ownership) : row.ownership;
        
        return {
          ...listing,
          ownership,
        };
      });

      return { listings, total };
    } catch (error: any) {
      logger.error('Failed to get active listings', {
        error: error?.message,
      });
      throw new InternalServerError('Failed to retrieve listings');
    }
  }

  /**
   * Get floor price for a drop collection
   */
  static async getFloorPrice(listingId: string): Promise<number | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const result = await pool.query<{ floor_price: number | null }>(
        `
          SELECT MIN(dol.price_credits) as floor_price
          FROM drop_ownership_listings dol
          INNER JOIN drop_ownership do ON dol.ownership_id = do.id
          WHERE do.listing_id = $1 AND dol.status = 'active'
        `,
        [listingId]
      );

      return result.rows[0]?.floor_price || null;
    } catch (error: any) {
      logger.error('Failed to get floor price', {
        error: error?.message,
        listingId,
      });
      return null;
    }
  }
}

