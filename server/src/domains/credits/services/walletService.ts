/**
 * Wallet Service
 * 
 * Responsibilities:
 * - Ensure wallet exists (create if needed)
 * - Get wallet balance
 * - Get wallet summary
 * 
 * Single Source of Truth for wallet management
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { CREDIT_CLAIM } from '../constants';
import type { CreditWallet } from '../types';
import { validateUserId } from '../validators';

export class WalletService {
  /**
   * Ensure a wallet exists for a user, creating it if necessary
   */
  static async ensureWallet(
    userId: string,
    client: PoolClient
  ): Promise<CreditWallet> {
    validateUserId(userId);

    const walletResult = await client.query<CreditWallet>(
      `SELECT * FROM credit_wallets WHERE user_id = $1 FOR UPDATE`,
      [userId]
    );

    if (walletResult.rows.length > 0) {
      return walletResult.rows[0];
    }

    await client.query(
      `INSERT INTO credit_wallets (user_id, balance) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`,
      [userId, CREDIT_CLAIM.DEFAULT_STARTING_BALANCE]
    );

    const created = await client.query<CreditWallet>(
      `SELECT * FROM credit_wallets WHERE user_id = $1`,
      [userId]
    );
    
    if (!created.rows[0]) {
      throw new InternalServerError('Failed to create wallet');
    }

    return created.rows[0];
  }

  /**
   * Get wallet balance (read-only)
   */
  static async getWallet(
    userId: string,
    clientOrPool?: PoolClient
  ): Promise<CreditWallet | null> {
    validateUserId(userId);

    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const result = await executor.query<CreditWallet>(
        `SELECT * FROM credit_wallets WHERE user_id = $1`,
        [userId]
      );

      return result.rows[0] || null;
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get wallet summary with transactions
   */
  static async getWalletSummary(
    userId: string,
    options: {
      transactionLimit?: number;
      includePurchases?: boolean;
    } = {}
  ): Promise<{
    balance: number;
    transactions: any[];
    purchases?: any[];
  }> {
    validateUserId(userId);

    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const wallet = await this.ensureWallet(userId, client);
      const { TransactionService } = await import('./transactionService');
      const transactions = await TransactionService.getTransactions(
        userId,
        options.transactionLimit || 25,
        client
      );

      let purchases: any[] | undefined;
      if (options.includePurchases) {
        const purchaseResult = await client.query(
          `
            SELECT * FROM design_set_purchases
            WHERE buyer_id = $1
            ORDER BY created_at DESC
            LIMIT 25
          `,
          [userId]
        );
        purchases = purchaseResult.rows;
      }

      await client.query('COMMIT');

      return {
        balance: wallet.balance,
        transactions,
        ...(purchases && { purchases }),
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

