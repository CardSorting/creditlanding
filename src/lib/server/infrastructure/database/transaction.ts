import { PoolClient } from 'pg';
import { neonDatabase } from './neonDatabase';
import logger from '../../shared/utils/logger';

/**
 * Execute a function within a database transaction
 * Automatically commits on success or rolls back on error
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = neonDatabase.getPool();
  if (!pool) {
    throw new Error('Database pool not available');
  }

  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    try {
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  } finally {
    client.release();
  }
}

