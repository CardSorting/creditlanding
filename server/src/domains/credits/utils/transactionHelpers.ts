/**
 * Transaction Helper Utilities
 * Reduces boilerplate for database transaction management
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { TRANSACTION } from '../constants';

export interface DatabaseTransactionOptions {
  isolationLevel?: 'SERIALIZABLE' | 'REPEATABLE READ' | 'READ COMMITTED' | 'READ UNCOMMITTED';
  readOnly?: boolean;
}

/**
 * Execute a function within a database transaction
 * Automatically handles BEGIN, COMMIT, ROLLBACK, and connection management
 */
export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>,
  options: DatabaseTransactionOptions = {}
): Promise<T> {
  const pool = neonDatabase.getPool();
  if (!pool) {
    throw new InternalServerError('Database connection not available');
  }

  const client = await pool.connect();
  const isolationLevel = options.isolationLevel || TRANSACTION.ISOLATION_LEVEL;
  const readOnly = options.readOnly || false;

  try {
    await client.query('BEGIN');
    
    if (readOnly) {
      await client.query('SET TRANSACTION READ ONLY');
    } else {
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${isolationLevel}`);
    }

    const result = await operation(client);

    await client.query('COMMIT');
    return result;
  } catch (error: any) {
    await client.query('ROLLBACK');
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

