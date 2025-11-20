import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { CreditTransaction } from './walletService';

export type TransactionType = 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund';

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
    if (!Number.isInteger(amount)) {
      throw new BadRequestError('Transaction amount must be an integer');
    }

    if (amount === 0) {
      throw new BadRequestError('Transaction amount must be non-zero');
    }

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
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const result = await executor.query<CreditTransaction>(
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
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }
}

