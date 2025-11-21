import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import {
  PRICE,
  CREDIT_CLAIM,
  ERROR_MESSAGES,
  TRANSACTION,
  LISTING_STATUS,
  TRANSACTION_TYPE,
} from '../constants';
import type {
  MarketplaceListing,
  MarketplaceListingWithDesigns,
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
  ListingStatus,
} from '../types';

// Re-export types for backward compatibility
export type {
  ListingStatus,
  MarketplaceListing,
  MarketplaceListingWithDesigns,
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
};

/**
 * Marketplace Service (Legacy)
 * 
 * ⚠️ DEPRECATED: This service contains legacy patterns with mixed responsibilities.
 * 
 * For new code, use specialized services instead:
 * - `ListingService` for listing operations
 * - `ListingQueryService` for querying listings
 * - `PurchaseService` for purchases
 * - `WalletService` for wallet operations
 * - `CreditService` for credit operations
 * 
 * This service is kept for:
 * - Table initialization (`initializeTables()`)
 * - Backward compatibility during migration
 * 
 * @deprecated Use specialized services instead
 */
export class MarketplaceService {
  /**
   * Create tables for marketplace + wallet flows.
   * 
   * This method is still used for initialization and should remain.
   */
  static async initializeTables(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping marketplace table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS credit_wallets (
          user_id VARCHAR(255) PRIMARY KEY,
          balance INTEGER NOT NULL DEFAULT 250 CHECK (balance >= 0),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS credit_transactions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          amount INTEGER NOT NULL CHECK (amount <> 0),
          type VARCHAR(32) NOT NULL CHECK (type IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund')),
          related_listing_id UUID,
          counterparty_id VARCHAR(255),
          description TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS marketplace_listings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          design_set_id UUID NOT NULL,
          seller_id VARCHAR(255) NOT NULL,
          seller_handle VARCHAR(255),
          title VARCHAR(255) NOT NULL,
          description TEXT,
          price_credits INTEGER NOT NULL CHECK (price_credits > 0),
          status VARCHAR(20) NOT NULL DEFAULT 'active',
          total_sales INTEGER NOT NULL DEFAULT 0,
          stock_limit INTEGER CHECK (stock_limit IS NULL OR stock_limit > 0),
          stock_available INTEGER CHECK (stock_available IS NULL OR stock_available >= 0),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS design_set_purchases (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          buyer_id VARCHAR(255) NOT NULL,
          seller_id VARCHAR(255) NOT NULL,
          credits_spent INTEGER NOT NULL CHECK (credits_spent > 0),
          idempotency_key TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
        CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_listings(seller_id);
        CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer ON design_set_purchases(buyer_id, created_at DESC);
        CREATE UNIQUE INDEX IF NOT EXISTS ux_design_purchases_unique ON design_set_purchases(listing_id, buyer_id);
        CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once ON marketplace_listings(design_set_id, seller_id) WHERE status = 'active';
        CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency ON design_set_purchases(buyer_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
      `);

      logger.info('Marketplace tables initialized');
    } catch (error: any) {
      logger.error('Failed to initialize marketplace tables', {
        error: error?.message,
      });
    }
  }

  private static async ensureWallet(
    userId: string,
    client: PoolClient
  ): Promise<CreditWallet> {
    const walletResult = await client.query<CreditWallet>(
      `SELECT * FROM credit_wallets WHERE user_id = $1 FOR UPDATE`,
      [userId]
    );

    if (walletResult.rows.length > 0) {
      return walletResult.rows[0];
    }

    await client.query(
      `INSERT INTO credit_wallets (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    const created = await client.query<CreditWallet>(
      `SELECT * FROM credit_wallets WHERE user_id = $1`,
      [userId]
    );
    return created.rows[0];
  }

  private static validatePrice(priceCredits: number) {
    if (priceCredits < PRICE.MIN_LISTING_PRICE) {
      throw new BadRequestError(`Price must be at least ${PRICE.MIN_LISTING_PRICE} credits`);
    }
    if (priceCredits > PRICE.MAX_LISTING_PRICE) {
      throw new BadRequestError(`Price cannot exceed ${PRICE.MAX_LISTING_PRICE} credits`);
    }
  }

  private static async adjustWalletAndRecordTx(
    client: PoolClient,
    userId: string,
    delta: number,
    tx: {
      type: CreditTransaction['type'];
      description: string;
      relatedListingId?: string | null;
      counterpartyId?: string | null;
    }
  ): Promise<CreditWallet> {
    if (!Number.isInteger(delta)) {
      throw new BadRequestError(ERROR_MESSAGES.INVALID_CREDIT_DELTA);
    }

    if (delta === 0) {
      throw new BadRequestError(ERROR_MESSAGES.ZERO_AMOUNT);
    }

    await this.ensureWallet(userId, client);

    const updated = await client.query<CreditWallet>(
      `
        UPDATE credit_wallets
        SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $2
        RETURNING *
      `,
      [delta, userId]
    );

    const wallet = updated.rows[0];
    if (!wallet) {
      throw new InternalServerError(ERROR_MESSAGES.FAILED_WALLET_UPDATE);
    }

    if (wallet.balance < 0) {
      throw new BadRequestError(ERROR_MESSAGES.INSUFFICIENT_CREDITS_FOR_OPERATION);
    }

    await client.query(
      `
        INSERT INTO credit_transactions (
          user_id, amount, type, related_listing_id, counterparty_id, description
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        userId,
        delta,
        tx.type,
        tx.relatedListingId || null,
        tx.counterpartyId || null,
        tx.description,
      ]
    );

    return wallet;
  }

  /**
   * Return wallet, transactions, purchases, and owned listings for a user.
   */
  static async getWalletSummary(userId: string): Promise<WalletSummary> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError(ERROR_MESSAGES.DATABASE_CONNECTION_UNAVAILABLE);
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const wallet = await this.ensureWallet(userId, client);

      const txResult = await client.query<CreditTransaction>(
        `
          SELECT * FROM credit_transactions
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT 25
        `,
        [userId]
      );

      const purchaseResult = await client.query<MarketplacePurchase>(
        `
          SELECT * FROM design_set_purchases
          WHERE buyer_id = $1
          ORDER BY created_at DESC
          LIMIT 25
        `,
        [userId]
      );

      const listings = await this.getListings(
        { sellerId: userId, includeInactive: true, buyerId: userId },
        client
      );

      await client.query('COMMIT');

      return {
        balance: wallet.balance,
        transactions: txResult.rows,
        purchases: purchaseResult.rows,
        myListings: listings,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to get wallet summary', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to fetch wallet summary');
    } finally {
      client.release();
    }
  }

  /**
   * Create a listing for a design set owned by the seller.
   * 
   * @deprecated Use ListingService.createListing() instead
   */
  static async createListing(
    sellerId: string,
    input: {
      designSetId: string;
      title: string;
      description?: string;
      priceCredits: number;
      sellerHandle?: string;
      stockLimit?: number | null;
    }
  ): Promise<MarketplaceListingWithDesigns> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError(ERROR_MESSAGES.DATABASE_CONNECTION_UNAVAILABLE);
    }

    if (!sellerId) {
      throw new BadRequestError(ERROR_MESSAGES.SELLER_ID_REQUIRED);
    }

    if (!input.designSetId || !input.title || !input.priceCredits) {
      throw new BadRequestError(ERROR_MESSAGES.REQUIRED_FIELDS_MISSING);
    }

    this.validatePrice(input.priceCredits);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);

      // Validate ownership of the design set
      const setCheck = await client.query<{ design_set_id: string }>(
        `
          SELECT design_set_id 
          FROM user_designs 
          WHERE design_set_id = $1 AND user_id = $2
          LIMIT 1
          FOR SHARE
        `,
        [input.designSetId, sellerId]
      );

      if (setCheck.rows.length === 0) {
        throw new BadRequestError('Design set not found or does not belong to the seller');
      }

      // ATOMIC CHECK: Verify if this design set was purchased and validate reselling eligibility
      // Check ALL purchases to handle edge case where user purchased from multiple listings
      // Use FOR UPDATE to lock rows and prevent concurrent modifications
      const purchasedCheck = await client.query<{ 
        purchase_id: string;
        listing_id: string;
        seller_id: string;
        stock_available: number | null;
        status: string;
        stock_limit: number | null;
        listing_exists: boolean;
      }>(
        `
          SELECT 
            dsp.id as purchase_id,
            dsp.listing_id,
            dsp.seller_id,
            COALESCE(ml.stock_available, -1) as stock_available,
            COALESCE(ml.status, 'deleted') as status,
            ml.stock_limit,
            CASE WHEN ml.id IS NOT NULL THEN true ELSE false END as listing_exists
          FROM design_set_purchases dsp
          LEFT JOIN marketplace_listings ml ON ml.id = dsp.listing_id
          WHERE dsp.design_set_id = $1 AND dsp.buyer_id = $2
          ORDER BY dsp.created_at DESC
          FOR UPDATE
        `,
        [input.designSetId, sellerId]
      );

      if (purchasedCheck.rows.length > 0) {
        // Check each purchase - user can only resell if ALL original listings are out of stock
        const blockingListings: Array<{ listingId: string; sellerId: string; reason: string }> = [];
        
        for (const purchase of purchasedCheck.rows) {
          // Edge case: Original listing was deleted (CASCADE should prevent this, but handle gracefully)
          if (!purchase.listing_exists) {
            // If listing was deleted, we can't verify stock status - allow reselling
            // This handles edge case where original seller deleted their listing
            continue;
          }

          // Edge case: Listing status is not active (paused, sold_out, etc.)
          // We still need to check stock for paused listings
          const hasUnlimitedStock = purchase.stock_limit === null || purchase.stock_limit === undefined;
          const isOutOfStock = purchase.stock_available !== null && 
                              purchase.stock_available !== undefined && 
                              purchase.stock_available <= 0;
          
          if (hasUnlimitedStock) {
            blockingListings.push({
              listingId: purchase.listing_id,
              sellerId: purchase.seller_id,
              reason: 'unlimited_stock'
            });
          } else if (!isOutOfStock) {
            blockingListings.push({
              listingId: purchase.listing_id,
              sellerId: purchase.seller_id,
              reason: 'in_stock'
            });
          }
        }

        // If any blocking listings exist, prevent reselling
        if (blockingListings.length > 0) {
          const unlimitedStockBlockers = blockingListings.filter(b => b.reason === 'unlimited_stock');
          const inStockBlockers = blockingListings.filter(b => b.reason === 'in_stock');
          
          if (unlimitedStockBlockers.length > 0) {
            throw new BadRequestError(
              'You cannot resell items purchased from listings with unlimited stock. ' +
              'The original seller(s) still have stock available.'
            );
          }
          
          if (inStockBlockers.length > 0) {
            // Re-verify stock atomically right before throwing error (prevent race conditions)
            const stockRecheck = await client.query<{ listing_id: string; stock_available: number | null }>(
              `
                SELECT listing_id, stock_available
                FROM marketplace_listings
                WHERE id = ANY($1::uuid[])
                FOR UPDATE
              `,
              [inStockBlockers.map(b => b.listingId)]
            );
            
            const stillInStock = stockRecheck.rows.filter(r => 
              r.stock_available !== null && r.stock_available > 0
            );
            
            if (stillInStock.length > 0) {
              const stockInfo = stillInStock.map(r => 
                `${r.stock_available} item(s)`
              ).join(', ');
              throw new BadRequestError(
                `You cannot resell this item yet. The original seller(s) still have ${stockInfo} in stock. ` +
                'You can only resell when all original listings are completely out of stock.'
              );
            }
            // If stock changed to 0 between checks, allow reselling (fall through)
          }
        }

        // Additional atomic check: Verify no active listings exist from original sellers
        // This prevents edge case where original seller creates new listing after selling out
        const originalSellerIds = [...new Set(purchasedCheck.rows
          .filter(p => p.listing_exists)
          .map(p => p.seller_id))];
        
        if (originalSellerIds.length > 0) {
          const activeOriginalListings = await client.query<{ id: string; seller_id: string; stock_available: number | null; stock_limit: number | null }>(
            `
              SELECT id, seller_id, stock_available, stock_limit
              FROM marketplace_listings
              WHERE design_set_id = $1 
                AND seller_id = ANY($2::varchar[])
                AND status = 'active'
                AND (stock_limit IS NULL OR stock_available > 0)
            FOR UPDATE
            `,
            [input.designSetId, originalSellerIds]
          );

          if (activeOriginalListings.rows.length > 0) {
            const blockers = activeOriginalListings.rows.map(r => {
              if (r.stock_limit === null) {
                return 'unlimited stock';
              }
              return `${r.stock_available} item(s) in stock`;
            }).join(', ');
            
            throw new BadRequestError(
              `You cannot resell this item. The original seller(s) have active listings with ${blockers} for this design set.`
            );
          }
        }
      }

      // ATOMIC CHECK: Ensure no other active listing for same set/seller exists
      // Use FOR UPDATE to prevent race conditions with concurrent listing creation
      const activeCheck = await client.query<{ id: string; status: string }>(
        `
          SELECT id, status
          FROM marketplace_listings 
          WHERE design_set_id = $1 AND seller_id = $2 AND status = 'active'
          LIMIT 1
          FOR UPDATE
        `,
        [input.designSetId, sellerId]
      );

      if (activeCheck.rows.length > 0) {
        throw new BadRequestError('An active listing for this set already exists');
      }

      // Final atomic validation: Re-check purchase eligibility right before insertion
      // This prevents race conditions where stock changes between initial check and insertion
      // Double-check that no original listings have restocked
      if (purchasedCheck.rows.length > 0) {
        const existingListingIds = purchasedCheck.rows
          .filter(p => p.listing_exists)
          .map(p => p.listing_id);
        
        if (existingListingIds.length > 0) {
          const finalStockCheck = await client.query<{
            listing_id: string;
            stock_available: number | null;
            stock_limit: number | null;
          }>(
            `
              SELECT 
                id as listing_id,
                stock_available,
                stock_limit
              FROM marketplace_listings
              WHERE id = ANY($1::uuid[])
                AND stock_limit IS NOT NULL
                AND stock_available > 0
              FOR UPDATE
            `,
            [existingListingIds]
          );

          if (finalStockCheck.rows.length > 0) {
            const blocking = finalStockCheck.rows[0];
            throw new BadRequestError(
              `Stock status changed during transaction. The original seller now has ${blocking.stock_available} item(s) in stock. ` +
              'Please try again when the original listing is out of stock.'
            );
          }
        }
      }

      // Validate stock limit if provided
      if (input.stockLimit !== undefined && input.stockLimit !== null) {
        if (input.stockLimit < 1) {
          throw new BadRequestError('Stock limit must be at least 1');
        }
      }

      const stockLimit = input.stockLimit !== undefined ? input.stockLimit : null;
      const stockAvailable = stockLimit !== null ? stockLimit : null;

      const result = await client.query<MarketplaceListing>(
        `
          INSERT INTO marketplace_listings (
            design_set_id,
            seller_id,
            seller_handle,
            title,
            description,
            price_credits,
            stock_limit,
            stock_available
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *
        `,
        [
          input.designSetId,
          sellerId,
          input.sellerHandle || null,
          input.title,
          input.description || null,
          input.priceCredits,
          stockLimit,
          stockAvailable,
        ]
      );

      await client.query('COMMIT');

      const listing = result.rows[0];
      const listings = await this.getListings({ listingId: listing.id });
      return listings[0];
    } catch (error: any) {
      await client.query('ROLLBACK');
      
      // Handle serialization failures (transaction conflicts) - allow retry
      if (error?.code === '40001' || error?.code === '40P01') {
        logger.warn('Transaction serialization failure, should retry', {
          sellerId,
          designSetId: input.designSetId,
          errorCode: error.code,
        });
        throw new BadRequestError(
          'Transaction conflict detected. Please try again in a moment.'
        );
      }
      
      if (error?.code === '23505') {
        // unique index on active listing
        throw new BadRequestError('An active listing for this set already exists');
      }
      
      if (error instanceof BadRequestError) {
        throw error;
      }
      
      logger.error('Failed to create listing', {
        error: error?.message,
        errorCode: error?.code,
        stack: error?.stack,
        sellerId,
        designSetId: input.designSetId,
      });
      throw new InternalServerError('Failed to create listing');
    } finally {
      client.release();
    }
  }

  /**
   * Get marketplace listings with optional filters.
   * 
   * @deprecated Use ListingQueryService.getListings() instead for pagination support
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
        conditions.push(`ml.status = '${LISTING_STATUS.ACTIVE}'`);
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
   * Purchase a listing using credits.
   * 
   * @deprecated Use PurchaseService.executePurchase() instead
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ) {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError(ERROR_MESSAGES.DATABASE_CONNECTION_UNAVAILABLE);
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);

      const listingResult = await client.query<MarketplaceListing>(
        `SELECT * FROM marketplace_listings WHERE id = $1 FOR UPDATE`,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingResult.rows[0];

      if (listing.status !== LISTING_STATUS.ACTIVE) {
        throw new BadRequestError(ERROR_MESSAGES.LISTING_NOT_ACTIVE);
      }

      if (listing.seller_id === buyerId) {
        throw new BadRequestError(ERROR_MESSAGES.CANNOT_PURCHASE_OWN_LISTING);
      }

      // Check stock availability if stock is limited
      if (listing.stock_available !== null && listing.stock_available !== undefined) {
        if (listing.stock_available <= 0) {
          throw new BadRequestError(ERROR_MESSAGES.OUT_OF_STOCK);
        }
      }

      const alreadyPurchased = await client.query(
        `SELECT 1 FROM design_set_purchases WHERE listing_id = $1 AND buyer_id = $2 LIMIT 1`,
        [listingId, buyerId]
      );

      if (alreadyPurchased.rows.length > 0) {
        throw new BadRequestError(ERROR_MESSAGES.ALREADY_PURCHASED);
      }

      const buyerWallet = await this.ensureWallet(buyerId, client);
      const sellerWallet = await this.ensureWallet(listing.seller_id, client);

      if (buyerWallet.balance < listing.price_credits) {
        throw new BadRequestError(ERROR_MESSAGES.INSUFFICIENT_CREDITS);
      }

      const price = listing.price_credits;

      // Idempotency / dedupe
      if (idempotencyKey) {
        const existing = await client.query<MarketplacePurchase>(
          `
            SELECT * FROM design_set_purchases 
            WHERE buyer_id = $1 AND idempotency_key = $2
            LIMIT 1
            FOR SHARE
          `,
          [buyerId, idempotencyKey]
        );
        if (existing.rows.length > 0) {
          const currentBuyer = await this.ensureWallet(buyerId, client);
          const currentSeller = await this.ensureWallet(listing.seller_id, client);
          await client.query('COMMIT');
          return {
            buyerWallet: currentBuyer,
            sellerWallet: currentSeller,
            purchase: existing.rows[0],
          };
        }
      }

      // Double-check unique purchase violation earlier than commit
      const dupCheck = await client.query(
        `SELECT 1 FROM design_set_purchases WHERE listing_id = $1 AND buyer_id = $2 LIMIT 1 FOR SHARE`,
        [listingId, buyerId]
      );
      if (dupCheck.rows.length > 0) {
        throw new BadRequestError(ERROR_MESSAGES.ALREADY_PURCHASED);
      }

      const updatedBuyer = await this.adjustWalletAndRecordTx(client, buyerId, -price, {
        type: TRANSACTION_TYPE.PURCHASE_DEBIT,
        description: `Purchased ${listing.title} for ${price} credits`,
        relatedListingId: listingId,
        counterpartyId: listing.seller_id,
      });

      const updatedSeller = await this.adjustWalletAndRecordTx(
        client,
        listing.seller_id,
        price,
        {
          type: TRANSACTION_TYPE.SALE_CREDIT,
          description: `Sold ${listing.title} for ${price} credits`,
          relatedListingId: listingId,
          counterpartyId: buyerId,
        }
      );

      const purchase = await client.query<MarketplacePurchase>(
        `
          INSERT INTO design_set_purchases (
            listing_id, design_set_id, buyer_id, seller_id, credits_spent, idempotency_key
          ) VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `,
        [listingId, listing.design_set_id, buyerId, listing.seller_id, price, idempotencyKey || null]
      );

      // Update sales count and decrement stock if limited
      if (listing.stock_available !== null && listing.stock_available !== undefined) {
        const newStock = listing.stock_available - 1;
        await client.query(
          `UPDATE marketplace_listings 
           SET total_sales = total_sales + 1, 
               stock_available = $2,
               updated_at = CURRENT_TIMESTAMP,
               status = CASE 
                 WHEN $2 <= 0 THEN 'sold_out'
                 ELSE status
               END
           WHERE id = $1`,
          [listingId, newStock]
        );
      } else {
        await client.query(
          `UPDATE marketplace_listings 
           SET total_sales = total_sales + 1, 
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [listingId]
        );
      }

      await client.query('COMMIT');

      return {
        buyerWallet: updatedBuyer,
        sellerWallet: updatedSeller,
        purchase: purchase.rows[0],
      };
    } catch (error: any) {
      await client.query('ROLLBACK');

      if (error?.code === '23505') {
        throw new BadRequestError(ERROR_MESSAGES.ALREADY_PURCHASED);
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

  /**
   * Controlled daily credit claim with cooldown and weekly cap.
   * 
   * @deprecated Use CreditService.claimDailyCredits() instead
   */
  static async claimDailyCredits(userId: string): Promise<CreditWallet> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError(ERROR_MESSAGES.DATABASE_CONNECTION_UNAVAILABLE);
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);
      const wallet = await this.ensureWallet(userId, client);

      // Enforce cooldown: 1 claim per 24h
      const recentClaim = await client.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM credit_transactions
          WHERE user_id = $1
            AND type = '${TRANSACTION_TYPE.CREDIT_GRANT}'
            AND description = 'daily_claim'
            AND created_at > (CURRENT_TIMESTAMP - INTERVAL '${CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS} HOURS')
        `,
        [userId]
      );

      if (parseInt(recentClaim.rows[0]?.count || '0', 10) > 0) {
        throw new BadRequestError(ERROR_MESSAGES.DAILY_CLAIM_COOLDOWN);
      }

      // Enforce rolling weekly cap
      const weeklyTotal = await client.query<{ total: string }>(
        `
          SELECT COALESCE(SUM(amount), 0) as total
          FROM credit_transactions
          WHERE user_id = $1
            AND type = '${TRANSACTION_TYPE.CREDIT_GRANT}'
            AND description = 'daily_claim'
            AND created_at > (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
        `,
        [userId]
      );

      const claimedThisWeek = parseInt(weeklyTotal.rows[0]?.total || '0', 10);
      if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
        throw new BadRequestError(ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED);
      }

      const updated = await this.adjustWalletAndRecordTx(client, userId, CREDIT_CLAIM.DAILY_CLAIM_AMOUNT, {
        type: TRANSACTION_TYPE.CREDIT_GRANT,
        description: 'daily_claim',
      });

      await client.query('COMMIT');
      return updated;
    } catch (error: any) {
      await client.query('ROLLBACK');
      if (error instanceof BadRequestError) {
        throw error;
      }

      logger.error('Failed to grant credits', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Unable to grant credits right now');
    } finally {
      client.release();
    }
  }
}
