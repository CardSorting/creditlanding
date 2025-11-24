/**
 * Idempotency Service
 * Ensures operations can be safely retried
 * Reduces friction for handling network failures and retries
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { v4 as uuidv4 } from 'uuid';

export interface IdempotencyRecord {
  idempotency_key: string;
  operation_type: string;
  user_id: string;
  result_data: any;
  created_at: Date;
}

/**
 * Idempotency service for credit operations
 * Prevents duplicate operations when retrying requests
 */
export class IdempotencyService {
  /**
   * Check if operation was already processed
   */
  static async checkIdempotency(
    idempotencyKey: string,
    operationType: string,
    userId: string,
    clientOrPool?: PoolClient
  ): Promise<IdempotencyRecord | null> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    
    if (!executor) {
      throw new Error('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const result = await executor.query<IdempotencyRecord>(
        `
          SELECT * FROM idempotency_keys
          WHERE idempotency_key = $1
            AND operation_type = $2
            AND user_id = $3
          LIMIT 1
        `,
        [idempotencyKey, operationType, userId]
      );

      return result.rows[0] || null;
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Store idempotency record
   * 
   * IMPROVED: Added TTL cleanup for old idempotency records
   */
  static async storeIdempotency(
    idempotencyKey: string,
    operationType: string,
    userId: string,
    resultData: any,
    client: PoolClient
  ): Promise<void> {
    await client.query(
      `
        INSERT INTO idempotency_keys (
          idempotency_key, operation_type, user_id, result_data, created_at
        ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        ON CONFLICT (idempotency_key, operation_type, user_id) DO NOTHING
      `,
      [idempotencyKey, operationType, userId, JSON.stringify(resultData)]
    );

    // Cleanup old idempotency records (older than 7 days)
    // This prevents unbounded growth of the idempotency table
    await client.query(
      `
        DELETE FROM idempotency_keys
        WHERE created_at < (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
      `
    ).catch(() => {
      // Ignore cleanup errors - not critical
    });
  }

  /**
   * Generate idempotency key
   */
  static generateKey(): string {
    return uuidv4();
  }

  /**
   * Execute operation with idempotency check
   */
  static async executeWithIdempotency<T>(
    idempotencyKey: string,
    operationType: string,
    userId: string,
    operation: () => Promise<T>,
    client: PoolClient
  ): Promise<T> {
    // Check if already processed
    const existing = await this.checkIdempotency(idempotencyKey, operationType, userId, client);
    if (existing) {
      return existing.result_data as T;
    }

    // Execute operation
    const result = await operation();

    // Store idempotency record
    await this.storeIdempotency(idempotencyKey, operationType, userId, result, client);

    return result;
  }
}

