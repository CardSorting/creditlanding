/**
 * Transaction Helper Utilities
 * Reduces boilerplate for database transaction management
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { TRANSACTION } from '../constants';
import { creditLogger } from './logger';

export interface DatabaseTransactionOptions {
  isolationLevel?: 'SERIALIZABLE' | 'REPEATABLE READ' | 'READ COMMITTED' | 'READ UNCOMMITTED';
  readOnly?: boolean;
}

/**
 * Execute a function within a database transaction
 * Automatically handles BEGIN, COMMIT, ROLLBACK, and connection management
 * 
 * IMPROVED: Added timeout support to prevent hanging transactions
 */
export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>,
  options: DatabaseTransactionOptions & { timeoutMs?: number } = {}
): Promise<T> {
  const pool = neonDatabase.getPool();
  if (!pool) {
    throw new InternalServerError('Database connection not available');
  }

  const client = await pool.connect();
  const isolationLevel = options.isolationLevel || TRANSACTION.ISOLATION_LEVEL;
  const readOnly = options.readOnly || false;
  const timeoutMs = options.timeoutMs || 30000; // Default 30 seconds

  // Create timeout promise
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new InternalServerError(`Transaction timeout after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    await client.query('BEGIN');
    
    if (readOnly) {
      await client.query('SET TRANSACTION READ ONLY');
    } else {
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${isolationLevel}`);
    }

    // Execute operation with timeout
    const result = await Promise.race([
      operation(client),
      timeoutPromise,
    ]);

    await client.query('COMMIT');
    return result;
    } catch (error: any) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        // Log rollback error but don't mask original error
        creditLogger.error('Failed to rollback transaction', rollbackError as Error);
      }
      throw error;
    } finally {
      client.release();
    }
}

/**
 * Execute a read-only operation (optimized for queries)
 */
export async function withReadOnlyTransaction<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  return withTransaction(operation, { readOnly: true, isolationLevel: 'READ COMMITTED' });
}

