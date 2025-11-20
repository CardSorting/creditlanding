import { PoolClient } from 'pg';
import { neonDatabase } from './neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

export type ListingStatus = 'active' | 'paused' | 'sold_out';

export interface MarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: ListingStatus;
  total_sales: number;
  created_at: Date;
  updated_at: Date;
}

export interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

export interface MarketplaceListingWithDesigns extends MarketplaceListing {
  designs: ListingDesignPreview[];
  purchased?: boolean;
}

export interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund';
  description?: string | null;
  related_listing_id?: string | null;
  counterparty_id?: string | null;
  created_at: Date;
}

export interface MarketplacePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  design_set_id: string;
  credits_spent: number;
  created_at: Date;
}

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: MarketplaceListingWithDesigns[];
}

export class MarketplaceService {
  /**
   * Create tables for marketplace + wallet flows.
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
          balance INTEGER NOT NULL DEFAULT 250,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS credit_transactions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          amount INTEGER NOT NULL,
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
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS design_set_purchases (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          buyer_id VARCHAR(255) NOT NULL,
          seller_id VARCHAR(255) NOT NULL,
          credits_spent INTEGER NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
        CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_listings(seller_id);
        CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer ON design_set_purchases(buyer_id, created_at DESC);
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

  /**
   * Return wallet, transactions, purchases, and owned listings for a user.
   */
  static async getWalletSummary(userId: string): Promise<WalletSummary> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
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
   */
  static async createListing(
    sellerId: string,
    input: {
      designSetId: string;
      title: string;
      description?: string;
      priceCredits: number;
      sellerHandle?: string;
    }
  ): Promise<MarketplaceListingWithDesigns> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!sellerId) {
      throw new BadRequestError('Seller ID is required');
    }

    if (!input.designSetId || !input.title || !input.priceCredits) {
      throw new BadRequestError('designSetId, title, and priceCredits are required');
    }

    // Validate ownership of the design set
    const setCheck = await pool.query<{ design_set_id: string }>(
      `
        SELECT design_set_id 
        FROM user_designs 
        WHERE design_set_id = $1 AND user_id = $2
        LIMIT 1
      `,
      [input.designSetId, sellerId]
    );

    if (setCheck.rows.length === 0) {
      throw new BadRequestError('Design set not found or does not belong to the seller');
    }

    const result = await pool.query<MarketplaceListing>(
      `
        INSERT INTO marketplace_listings (
          design_set_id,
          seller_id,
          seller_handle,
          title,
          description,
          price_credits
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `,
      [
        input.designSetId,
        sellerId,
        input.sellerHandle || null,
        input.title,
        input.description || null,
        input.priceCredits,
      ]
    );

    const listing = result.rows[0];
    const listings = await this.getListings({ listingId: listing.id });
    return listings[0];
  }

  /**
   * Get marketplace listings with optional filters.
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
   * Purchase a listing using credits.
   */
  static async purchaseListing(listingId: string, buyerId: string) {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const listingResult = await client.query<MarketplaceListing>(
        `SELECT * FROM marketplace_listings WHERE id = $1 FOR UPDATE`,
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
        throw new BadRequestError('You cannot purchase your own listing');
      }

      const alreadyPurchased = await client.query(
        `SELECT 1 FROM design_set_purchases WHERE listing_id = $1 AND buyer_id = $2 LIMIT 1`,
        [listingId, buyerId]
      );

      if (alreadyPurchased.rows.length > 0) {
        throw new BadRequestError('You already purchased this design set');
      }

      const buyerWallet = await this.ensureWallet(buyerId, client);
      const sellerWallet = await this.ensureWallet(listing.seller_id, client);

      if (buyerWallet.balance < listing.price_credits) {
        throw new BadRequestError('Insufficient credits to purchase this set');
      }

      const price = listing.price_credits;

      const updatedBuyer = await client.query<CreditWallet>(
        `UPDATE credit_wallets SET balance = balance - $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING *`,
        [price, buyerId]
      );

      const updatedSeller = await client.query<CreditWallet>(
        `UPDATE credit_wallets SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING *`,
        [price, listing.seller_id]
      );

      const buyerTx = await client.query<CreditTransaction>(
        `
          INSERT INTO credit_transactions (
            user_id, amount, type, related_listing_id, counterparty_id, description
          ) VALUES ($1, $2, 'purchase_debit', $3, $4, $5)
          RETURNING *
        `,
        [
          buyerId,
          -price,
          listingId,
          listing.seller_id,
          `Purchased ${listing.title} for ${price} credits`,
        ]
      );

      const sellerTx = await client.query<CreditTransaction>(
        `
          INSERT INTO credit_transactions (
            user_id, amount, type, related_listing_id, counterparty_id, description
          ) VALUES ($1, $2, 'sale_credit', $3, $4, $5)
          RETURNING *
        `,
        [
          listing.seller_id,
          price,
          listingId,
          buyerId,
          `Sold ${listing.title} for ${price} credits`,
        ]
      );

      const purchase = await client.query<MarketplacePurchase>(
        `
          INSERT INTO design_set_purchases (
            listing_id, design_set_id, buyer_id, seller_id, credits_spent
          ) VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `,
        [listingId, listing.design_set_id, buyerId, listing.seller_id, price]
      );

      await client.query(
        `UPDATE marketplace_listings SET total_sales = total_sales + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [listingId]
      );

      await client.query('COMMIT');

      return {
        buyerWallet: updatedBuyer.rows[0],
        sellerWallet: updatedSeller.rows[0],
        buyerTransaction: buyerTx.rows[0],
        sellerTransaction: sellerTx.rows[0],
        purchase: purchase.rows[0],
      };
    } catch (error: any) {
      await client.query('ROLLBACK');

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
   * Grant credits to a wallet (no cash involved).
   */
  static async grantCredits(
    userId: string,
    amount: number,
    reason?: string
  ): Promise<CreditWallet> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const wallet = await this.ensureWallet(userId, client);

      if (amount <= 0) {
        throw new BadRequestError('Amount must be positive');
      }

      const updated = await client.query<CreditWallet>(
        `
          UPDATE credit_wallets
          SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $2
          RETURNING *
        `,
        [amount, userId]
      );

      await client.query(
        `
          INSERT INTO credit_transactions (
            user_id, amount, type, description
          ) VALUES ($1, $2, 'credit_grant', $3)
        `,
        [userId, amount, reason || 'Credits added to wallet']
      );

      await client.query('COMMIT');
      return updated.rows[0];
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
