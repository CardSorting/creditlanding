/**
 * Wallet Service (Marketplace Domain)
 * 
 * This is a thin facade over the centralized Credits domain services.
 * All credit operations are delegated to the centralized Credits domain
 * for single source of truth.
 * 
 * Responsibilities:
 * - Marketplace-specific wallet summaries (includes listings)
 * - Seller listings queries
 * 
 * Credit operations are delegated to the centralized Credits domain:
 * - Wallet management → Credits.WalletService
 * - Credit operations → Credits.CreditService
 * - Transactions → Credits.TransactionService
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { 
  CreditService, 
  WalletService as CentralizedWalletService, 
  TransactionService,
  withTransaction 
} from '../../credits';
import { TRANSACTION } from '../../credits/constants';
import { ListingQueryService } from './listingQueryService';
import { PAGINATION } from '../constants';
import type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
  MarketplaceListingWithDesigns,
} from '../types';

// Re-export types for backward compatibility
export type {
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
};

/**
 * Wallet Service - Facade for Centralized Credits Domain
 * 
 * All credit operations delegate to the centralized Credits domain
 * which serves as the single source of truth.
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
   * Get wallet summary including balance, transactions, purchases, and listings
   * Uses centralized services for credit operations
   */
  static async getWalletSummary(userId: string): Promise<WalletSummary> {
    return await withTransaction(async (client) => {
      const wallet = await this.ensureWallet(userId, client);

      const txResult = await TransactionService.getTransactions(
        userId,
        PAGINATION.TRANSACTION_LIMIT,
        client
      );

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
    return await withTransaction(async (client) => {
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);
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

