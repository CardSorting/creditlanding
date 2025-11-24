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
   * 
   * IMPROVED: Added validation and error handling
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

    // Validate transaction type
    const validTypes = ['purchase_debit', 'sale_credit', 'credit_grant', 'refund'];
    if (!validTypes.includes(type)) {
      throw new BadRequestError(`Invalid transaction type: ${type}`);
    }

    // Validate amount is within reasonable bounds
    if (Math.abs(amount) > 1_000_000_000) {
      throw new BadRequestError('Transaction amount exceeds maximum allowed');
    }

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

    if (!result.rows[0] || !result.rows[0].id) {
      throw new InternalServerError('Failed to record transaction');
    }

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
   * 
   * IMPROVED: Added validation and bounds checking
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
    
    // Validate and bound limit/offset
    const maxLimit = 1000; // Maximum limit to prevent excessive queries
    const limit = Math.min(Math.max(filters.limit || 25, 1), maxLimit);
    const offset = Math.max(filters.offset || 0, 0);

    // Validate date range
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      throw new BadRequestError('Start date must be before end date');
    }

    // Validate transaction type if provided
    if (filters.type) {
      const validTypes = ['purchase_debit', 'sale_credit', 'credit_grant', 'refund'];
      if (!validTypes.includes(filters.type)) {
        throw new BadRequestError(`Invalid transaction type: ${filters.type}`);
      }
    }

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

