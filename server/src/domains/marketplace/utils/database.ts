/**
 * Database Utilities for Marketplace Services
 * Centralized database connection and transaction handling
 */

import { Pool, PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { TRANSACTION, ERROR_MESSAGES } from '../constants';

/**
 * Get database pool with error handling
 */
export function getDatabasePool(): Pool {
  const pool = neonDatabase.getPool();
  if (!pool) {
    throw new InternalServerError(ERROR_MESSAGES.DATABASE_POOL_UNAVAILABLE);
  }
  return pool;
}

/**
 * Execute a function within a database transaction
 * Handles BEGIN, COMMIT, ROLLBACK automatically
 */
export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = getDatabasePool();
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);
    
    const result = await operation(client);
    
    await client.query('COMMIT');
    return result;
  } catch (error: any) {
    await client.query('ROLLBACK');
    logger.error('Transaction failed', {
      error: error?.message,
      stack: error?.stack,
    });
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Execute a function with a database client (no transaction)
 * Useful for read-only operations
 */
export async function withClient<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = getDatabasePool();
  const client = await pool.connect();
  
  try {
    return await operation(client);
  } finally {
    client.release();
  }
}

/**
 * Get a client from pool or use provided client
 * Useful for operations that might be called within existing transactions
 */
export async function getClientOrPool(
  providedClient?: PoolClient
): Promise<PoolClient> {
  if (providedClient) {
    return providedClient;
  }
  
  const pool = getDatabasePool();
  return await pool.connect();
}

/**
 * Release client if it was created by this function
 */
export function releaseClientIfNeeded(
  client: PoolClient,
  wasCreated: boolean
): void {
  if (wasCreated) {
    client.release();
  }
}

/**
 * Parse JSON metadata from database
 */
export function parseMetadata(metadata: any): any | null {
  if (!metadata) return null;
  if (typeof metadata === 'string') {
    try {
      return JSON.parse(metadata);
    } catch {
      return null;
    }
  }
  return metadata;
}

/**
 * Stringify metadata for database storage
 */
export function stringifyMetadata(metadata: any): string | null {
  if (!metadata) return null;
  try {
    return JSON.stringify(metadata);
  } catch {
    return null;
  }
}

/**
 * Parse JSON data from database (handles string, object, or array)
 */
export function parseJsonData<T = any>(data: any): T | null {
  if (!data) return null;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }
  return data as T;
}

/**
 * Parse traits array from database
 */
export function parseTraits(traitsJson: any): Array<{ trait_type: string; value: string }> {
  if (!traitsJson) return [];
  if (typeof traitsJson === 'string') {
    try {
      const parsed = JSON.parse(traitsJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  if (Array.isArray(traitsJson)) {
    return traitsJson;
  }
  return [];
}

