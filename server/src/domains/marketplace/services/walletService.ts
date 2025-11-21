import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ListingQueryService } from './listingQueryService';
import { CreditService } from './creditService';
import { TransactionService } from './transactionService';
import { PAGINATION, ERROR_MESSAGES } from '../constants';
import type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
  MarketplaceListingWithDesigns,
} from '../types';
import { withTransaction, getDatabasePool } from '../utils/database';

// Re-export types for backward compatibility
export type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
};

/**
 * Wallet Service
 * 
 * Responsibilities:
 * - Wallet management (ensure wallet exists)
 * - Wallet summary (balance, transactions, purchases, listings)
 * - Seller listings queries
 * 
 * Does NOT:
 * - Process transactions (delegates to CreditService)
 * - Record transactions (delegates to TransactionService)
 * - Adjust balances (delegates to CreditService)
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
    return await withTransaction(async (client) => {
      const wallet = await this.ensureWallet(userId, client);

      const txResult = await TransactionService.getTransactions(userId, PAGINATION.TRANSACTION_LIMIT, client);

      const purchaseResult = await client.query<MarketplacePurchase>(
        `
          SELECT * FROM design_set_purchases
          WHERE buyer_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,
        [userId, PAGINATION.TRANSACTION_LIMIT]
      );

      const listingsResult = await ListingQueryService.getListings(
        { sellerId: userId, includeInactive: true, buyerId: userId },
        client
      );

      return {
        balance: wallet.balance,
        transactions: txResult,
        purchases: purchaseResult.rows,
        myListings: listingsResult.listings,
      };
    });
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
    return await withTransaction(async (client) => {
      return await this.ensureWallet(userId, client);
    });
  }

  /**
   * Claim daily free credits with cooldown and weekly cap
   * Delegates to CreditService
   */
  static async claimDailyCredits(userId: string): Promise<CreditWallet> {
    return await withTransaction(async (client) => {
      await this.ensureWallet(userId, client);
      return await CreditService.claimDailyCredits(client, userId);
    });
  }

  /**
   * Alias for claimDailyCredits for backward compatibility
   */
  static async claimCredits(userId: string): Promise<CreditWallet> {
    return this.claimDailyCredits(userId);
  }
}

