import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ListingQueryService } from './listingQueryService';
import { CreditService, WalletService as CentralizedWalletService, TransactionService } from '../../credits';
import { PAGINATION } from '../constants';
import type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
  MarketplaceListingWithDesigns,
} from '../types';
import { withTransaction } from '../utils/database';

// Re-export types for backward compatibility
export type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
};

/**
 * Wallet Service (Marketplace Domain)
 * 
 * This is a thin wrapper around the centralized Credits domain services.
 * It provides marketplace-specific functionality while delegating credit operations
 * to the centralized Credits domain for single source of truth.
 * 
 * Responsibilities:
 * - Marketplace-specific wallet summaries (includes listings)
 * - Seller listings queries
 * 
 * Credit operations are delegated to the centralized Credits domain:
 * - Wallet management → CentralizedWalletService
 * - Credit operations → CreditService
 * - Transactions → TransactionService
 */
export class WalletService {
  /**
   * Ensure a wallet exists for a user, creating it if necessary
   * Delegates to centralized WalletService
   */
  static async ensureWallet(
    userId: string,
    client: PoolClient
  ): Promise<CreditWallet> {
    return CentralizedWalletService.ensureWallet(userId, client);
  }

  /**
   * Adjust wallet balance and record transaction atomically
   * Delegates to centralized CreditService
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
   * Uses centralized services for credit operations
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
   * Delegates to centralized WalletService
   */
  static async getWallet(userId: string): Promise<CreditWallet> {
    const wallet = await CentralizedWalletService.getWallet(userId);
    if (!wallet) {
      return await withTransaction(async (client) => {
        return await this.ensureWallet(userId, client);
      });
    }
    return wallet;
  }

  /**
   * Claim daily free credits with cooldown and weekly cap
   * Delegates to centralized CreditService
   */
  static async claimDailyCredits(userId: string): Promise<CreditWallet> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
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

