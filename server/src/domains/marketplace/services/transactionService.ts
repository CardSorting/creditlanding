import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { ERROR_MESSAGES } from '../constants';
import type { CreditTransaction, TransactionType } from '../types';
import { validateTransactionAmount } from '../utils/validators';
import { getDatabasePool } from '../utils/database';

// Re-export type for backward compatibility
export type { TransactionType } from '../types';

/**
 * Atomic service for recording credit transactions
 * Single Responsibility: Record transaction history
 */
export class TransactionService {
  /**
   * Record a credit transaction
   */
  static async recordTransaction(
    client: PoolClient,
    userId: string,
    amount: number,
    type: TransactionType,
    options: {
      description?: string;
      relatedListingId?: string | null;
      counterpartyId?: string | null;
    } = {}
  ): Promise<void> {
    validateTransactionAmount(amount);

    await client.query(
      `
        INSERT INTO credit_transactions (
          user_id, amount, type, related_listing_id, counterparty_id, description
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        userId,
        amount,
        type,
        options.relatedListingId || null,
        options.counterpartyId || null,
        options.description || null,
      ]
    );
  }

  /**
   * Get transaction history for a user
   */
  static async getTransactions(
    userId: string,
    limit: number = 25,
    clientOrPool?: PoolClient
  ): Promise<CreditTransaction[]> {
    if (clientOrPool) {
      const result = await clientOrPool.query<CreditTransaction>(
        `
          SELECT * FROM credit_transactions
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,
        [userId, limit]
      );
      return result.rows;
    }

    const pool = getDatabasePool();
    const client = await pool.connect();
    try {
      const result = await client.query<CreditTransaction>(
        `
          SELECT * FROM credit_transactions
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        `,
        [userId, limit]
      );
      return result.rows;
    } finally {
      client.release();
    }
  }
}

