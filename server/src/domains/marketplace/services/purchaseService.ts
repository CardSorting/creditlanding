import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { WalletService } from './walletService';
import { StockService } from './stockService';
import { CreditService } from './creditService';
import { DropService } from '../../drops/services/dropService';
import { DropOwnershipService } from '../../drops/services/dropOwnershipService';
import { LISTING_STATUS, ERROR_MESSAGES } from '../constants';
import type { MarketplaceListing } from '../types';

/**
 * Purchase Service
 * 
 * Responsibilities:
 * - Validate purchase eligibility
 * - Process purchase transactions
 * - Coordinate with wallet, stock, and drop services
 * 
 * Does NOT:
 * - Manage listings (delegates to ListingService)
 * - Handle queries (delegates to ListingQueryService)
 * - Manage stock directly (delegates to StockService)
 */
export class PurchaseService {
  /**
   * Validate purchase eligibility
   */
  static async validatePurchase(
    client: PoolClient,
    listingId: string,
    buyerId: string
  ): Promise<MarketplaceListing> {
    const listingResult = await client.query<MarketplaceListing>(
      `SELECT * FROM marketplace_listings WHERE id = $1 FOR UPDATE`,
      [listingId]
    );

    if (listingResult.rows.length === 0) {
      throw new NotFoundError(ERROR_MESSAGES.LISTING_NOT_FOUND);
    }

    const listing = listingResult.rows[0];

    if (listing.status !== LISTING_STATUS.ACTIVE) {
      throw new BadRequestError(ERROR_MESSAGES.LISTING_NOT_ACTIVE);
    }

    if (listing.seller_id === buyerId) {
      throw new BadRequestError(ERROR_MESSAGES.CANNOT_PURCHASE_OWN_LISTING);
    }

    // Check stock availability
    const stockStatus = await StockService.getStockStatus(client, listingId);
    if (stockStatus.isOutOfStock) {
      throw new BadRequestError(ERROR_MESSAGES.OUT_OF_STOCK);
    }

    // Validate drop availability if this is a drop
    if (listing.is_drop) {
      const dropInfo = DropService.getDropInfo({
        is_drop: listing.is_drop,
        drop_start_time: listing.drop_start_time,
        drop_end_time: listing.drop_end_time,
        drop_status: listing.drop_status,
        stock_limit: listing.stock_limit,
        stock_available: listing.stock_available,
      });
      DropService.validateDropPurchase(dropInfo);
    }

    // Check buyer wallet balance
    const buyerWallet = await WalletService.ensureWallet(buyerId, client);
    if (buyerWallet.balance < listing.price_credits) {
      throw new BadRequestError(ERROR_MESSAGES.INSUFFICIENT_CREDITS);
    }

    // Check for duplicate purchase
    const dupCheck = await client.query(
      `SELECT 1 FROM design_set_purchases WHERE listing_id = $1 AND buyer_id = $2 LIMIT 1 FOR SHARE`,
      [listingId, buyerId]
    );
    if (dupCheck.rows.length > 0) {
      throw new BadRequestError(ERROR_MESSAGES.ALREADY_PURCHASED);
    }

    return listing;
  }

  /**
   * Process purchase transaction
   */
  static async processPurchase(
    client: PoolClient,
    listing: MarketplaceListing,
    buyerId: string,
    idempotencyKey?: string
  ): Promise<{
    buyerWallet: any;
    sellerWallet: any;
    purchase: any;
  }> {
    // Idempotency check
    if (idempotencyKey) {
      const existing = await client.query<{ id: string }>(
        `
          SELECT * FROM design_set_purchases 
          WHERE buyer_id = $1 AND idempotency_key = $2
          LIMIT 1
          FOR SHARE
        `,
        [buyerId, idempotencyKey]
      );
      if (existing.rows.length > 0) {
        const currentBuyer = await WalletService.ensureWallet(buyerId, client);
        const currentSeller = await WalletService.ensureWallet(listing.seller_id, client);
        return {
          buyerWallet: currentBuyer,
          sellerWallet: currentSeller,
          purchase: existing.rows[0],
        };
      }
    }

    const price = listing.price_credits;

    // Debit buyer
    const updatedBuyer = await CreditService.adjustBalanceWithTransaction(
      client,
      buyerId,
      -price,
      {
        type: 'purchase_debit',
        description: `Purchased ${listing.title} for ${price} credits`,
        relatedListingId: listing.id,
        counterpartyId: listing.seller_id,
      }
    );

    // Credit seller
    const updatedSeller = await CreditService.adjustBalanceWithTransaction(
      client,
      listing.seller_id,
      price,
      {
        type: 'sale_credit',
        description: `Sold ${listing.title} for ${price} credits`,
        relatedListingId: listing.id,
        counterpartyId: buyerId,
      }
    );

    // Record purchase
    const purchase = await client.query<{ id: string }>(
      `
        INSERT INTO design_set_purchases (
          listing_id, design_set_id, buyer_id, seller_id, credits_spent, idempotency_key
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `,
      [listing.id, listing.design_set_id, buyerId, listing.seller_id, price, idempotencyKey || null]
    );

    // Update stock
    await StockService.decrementStock(
      client,
      listing.id,
      listing.stock_available
    );

    // Create ownership token if this is a drop (NFT-style ownership)
    if (listing.is_drop) {
      try {
        await DropOwnershipService.createOwnershipToken(
          client,
          purchase.rows[0].id,
          listing.id,
          listing.design_set_id,
          buyerId,
          price
        );
      } catch (error: any) {
        logger.error('Failed to create ownership token for drop purchase', {
          error: error?.message,
          purchaseId: purchase.rows[0].id,
          listingId: listing.id,
          buyerId,
        });
        // Don't fail the purchase if ownership token creation fails
        // The purchase is still valid, ownership token is just metadata
      }
    }

    return {
      buyerWallet: updatedBuyer,
      sellerWallet: updatedSeller,
      purchase: purchase.rows[0],
    };
  }

  /**
   * Execute complete purchase flow
   */
  static async executePurchase(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ) {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      const listing = await this.validatePurchase(client, listingId, buyerId);
      const result = await this.processPurchase(client, listing, buyerId, idempotencyKey);

      await client.query('COMMIT');
      return result;
    } catch (error: any) {
      await client.query('ROLLBACK');

      if (error?.code === '23505') {
        throw new BadRequestError('You already purchased this design set');
      }

      if (error instanceof BadRequestError || error instanceof NotFoundError) {
        throw error;
      }

      logger.error('Failed to purchase listing', {
        error: error?.message,
        listingId,
        buyerId,
      });
      throw new InternalServerError('Failed to complete purchase');
    } finally {
      client.release();
    }
  }
}

