import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ListingQueryService } from './listingQueryService';
import { MarketplaceListingWithDesigns } from './listingTypes';
import { CreditService } from './creditService';
import { TransactionService } from './transactionService';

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

const DAILY_CLAIM_AMOUNT = 200;
const DAILY_CLAIM_COOLDOWN_HOURS = 24;
const WEEKLY_CLAIM_CAP = 1200;

/**
 * Service for wallet and seller operations
 * Handles: wallet management, credit transactions, daily claims, seller listings
 */
export class WalletService {
  /**
   * Ensure a wallet exists for a user, creating it if necessary
   */
  static async ensureWallet(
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
   * Adjust wallet balance and record transaction atomically
   * Delegates to CreditService
   */
  static async adjustWalletAndRecordTx(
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
    await this.ensureWallet(userId, client);
    return CreditService.adjustBalanceWithTransaction(client, userId, delta, tx);
  }

  /**
   * Get wallet summary including balance, transactions, purchases, and listings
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

      const txResult = await TransactionService.getTransactions(userId, 25, client);

      const purchaseResult = await client.query<MarketplacePurchase>(
        `
          SELECT * FROM design_set_purchases
          WHERE buyer_id = $1
          ORDER BY created_at DESC
          LIMIT 25
        `,
        [userId]
      );

      const listingsResult = await ListingQueryService.getListings(
        { sellerId: userId, includeInactive: true, buyerId: userId },
        client
      );

      await client.query('COMMIT');

      return {
        balance: wallet.balance,
        transactions: txResult,
        purchases: purchaseResult.rows,
        myListings: listingsResult.listings,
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
   * Get seller's listings with optional filters
   * Delegates to ListingQueryService
   */
  static async getMyListings(
    userId: string,
    options?: {
      status?: 'active' | 'paused' | 'sold_out';
      includeInactive?: boolean;
    }
  ): Promise<MarketplaceListingWithDesigns[]> {
    const result = await ListingQueryService.getListings({
      sellerId: userId,
      status: options?.status,
      includeInactive: options?.includeInactive,
      buyerId: userId,
    });
    return result.listings;
  }

  /**
   * Get wallet information for a user
   */
  static async getWallet(userId: string): Promise<CreditWallet> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const wallet = await this.ensureWallet(userId, client);
      return wallet;
    } finally {
      client.release();
    }
  }

  /**
   * Claim daily free credits with cooldown and weekly cap
   * Delegates to CreditService
   */
  static async claimDailyCredits(userId: string): Promise<CreditWallet> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");
      
      await this.ensureWallet(userId, client);
      const wallet = await CreditService.claimDailyCredits(client, userId);

      await client.query('COMMIT');
      return wallet;
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Alias for claimDailyCredits for backward compatibility
   */
  static async claimCredits(userId: string): Promise<CreditWallet> {
    return this.claimDailyCredits(userId);
  }
}

