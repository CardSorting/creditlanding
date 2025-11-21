/**
 * Transaction Service
 * 
 * Responsibilities:
 * - Record credit transactions (immutable ledger)
 * - Query transaction history
 * 
 * Single Source of Truth for all transaction recording
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { validateTransactionAmount, validateUserId } from '../validators';
import type { CreditTransaction, TransactionOptions, TransactionType } from '../types';

export class TransactionService {
  /**
   * Record a credit transaction (immutable ledger entry)
   * Returns the transaction ID for tracking
   */
  static async recordTransaction(
    client: PoolClient,
    userId: string,
    amount: number,
    type: TransactionType,
    options: TransactionOptions = {}
  ): Promise<string> {
    validateUserId(userId);
    validateTransactionAmount(amount);

    const result = await client.query<{ id: string }>(
      `
        INSERT INTO credit_transactions (
          user_id, amount, type, related_listing_id, counterparty_id, description
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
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

    return result.rows[0].id;
  }

  /**
   * Get transaction history for a user
   */
  static async getTransactions(
    userId: string,
    limit: number = 25,
    clientOrPool?: PoolClient
  ): Promise<CreditTransaction[]> {
    validateUserId(userId);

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

  /**
   * Get transactions with filters
   */
  static async getTransactionsWithFilters(
    userId: string,
    filters: {
      limit?: number;
      offset?: number;
      type?: TransactionType;
      startDate?: Date;
      endDate?: Date;
    },
    clientOrPool?: PoolClient
  ): Promise<CreditTransaction[]> {
    validateUserId(userId);

    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;
    const limit = filters.limit || 25;
    const offset = filters.offset || 0;

    try {
      let query = `
        SELECT * FROM credit_transactions
        WHERE user_id = $1
      `;
      const params: any[] = [userId];
      let paramIndex = 2;

      if (filters.type) {
        query += ` AND type = $${paramIndex}`;
        params.push(filters.type);
        paramIndex++;
      }

      if (filters.startDate) {
        query += ` AND created_at >= $${paramIndex}`;
        params.push(filters.startDate);
        paramIndex++;
      }

      if (filters.endDate) {
        query += ` AND created_at <= $${paramIndex}`;
        params.push(filters.endDate);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const result = await executor.query<CreditTransaction>(query, params);
      return result.rows;
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }
}

