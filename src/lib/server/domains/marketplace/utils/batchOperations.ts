/**
 * Batch Operation Utilities
 * Utilities for performing batch operations efficiently
 */

import { PoolClient } from 'pg';
import { withTransaction } from './database';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface BatchOperation<T> {
  item: T;
  operation: (client: PoolClient, item: T) => Promise<any>;
}

export interface BatchResult<T> {
  successful: Array<{ item: T; result: any }>;
  failed: Array<{ item: T; error: Error }>;
  totalProcessed: number;
}

/**
 * Execute multiple operations in a single transaction
 */
export async function executeBatch<T>(
  operations: BatchOperation<T>[],
  options: {
    stopOnError?: boolean; // If true, stop on first error and rollback
    continueOnError?: boolean; // If true, continue processing even if some fail
    batchSize?: number; // Process in chunks
  } = {}
): Promise<BatchResult<T>> {
  const {
    stopOnError = false,
    continueOnError = true,
    batchSize = 100,
  } = options;

  if (stopOnError && continueOnError) {
    throw new Error('Cannot set both stopOnError and continueOnError to true');
  }

  const result: BatchResult<T> = {
    successful: [],
    failed: [],
    totalProcessed: 0,
  };

  // Process in batches if batchSize is specified
  if (batchSize > 0 && operations.length > batchSize) {
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      const batchResult = await executeBatch(batch, {
        stopOnError,
        continueOnError,
        batchSize: 0, // Don't recurse
      });

      result.successful.push(...batchResult.successful);
      result.failed.push(...batchResult.failed);
      result.totalProcessed += batchResult.totalProcessed;

      if (stopOnError && batchResult.failed.length > 0) {
        break;
      }
    }

    return result;
  }

  // Execute all operations in a single transaction
  if (stopOnError) {
    // All-or-nothing: rollback on any error
    return await withTransaction(async (client) => {
      for (const op of operations) {
        try {
          const opResult = await op.operation(client, op.item);
          result.successful.push({ item: op.item, result: opResult });
          result.totalProcessed++;
        } catch (error: any) {
          result.failed.push({ item: op.item, error });
          result.totalProcessed++;
          throw error; // Rollback transaction
        }
      }
      return result;
    });
  } else {
    // Continue on error: commit successful, track failures
    return await withTransaction(async (client) => {
      for (const op of operations) {
        try {
          const opResult = await op.operation(client, op.item);
          result.successful.push({ item: op.item, result: opResult });
          result.totalProcessed++;
        } catch (error: any) {
          result.failed.push({ item: op.item, error });
          result.totalProcessed++;
          
          if (!continueOnError) {
            throw error; // Stop processing
          }
          
          logger.warn('Batch operation failed, continuing', {
            error: error?.message,
            item: op.item,
          });
        }
      }
      return result;
    });
  }
}

/**
 * Execute batch insert operations
 */
export async function batchInsert<T extends Record<string, any>>(
  client: PoolClient,
  table: string,
  items: T[],
  options: {
    columns?: string[]; // If not provided, uses all keys from first item
    onConflict?: string; // e.g., "ON CONFLICT (id) DO NOTHING"
    returning?: string; // e.g., "RETURNING *"
  } = {}
): Promise<any[]> {
  if (items.length === 0) {
    return [];
  }

  const { columns, onConflict, returning } = options;
  const columnNames = columns || Object.keys(items[0]);
  const placeholders: string[] = [];
  const values: any[] = [];

  items.forEach((item, index) => {
    const itemPlaceholders = columnNames.map((_, colIndex) => {
      const paramIndex = index * columnNames.length + colIndex + 1;
      return `$${paramIndex}`;
    });
    placeholders.push(`(${itemPlaceholders.join(', ')})`);
    values.push(...columnNames.map(col => item[col]));
  });

  let query = `
    INSERT INTO ${table} (${columnNames.join(', ')})
    VALUES ${placeholders.join(', ')}
  `;

  if (onConflict) {
    query += ` ${onConflict}`;
  }

  if (returning) {
    query += ` ${returning}`;
  }

  const result = await client.query(query, values);
  return returning ? result.rows : [];
}

/**
 * Execute batch update operations
 */
export async function batchUpdate<T extends Record<string, any>>(
  client: PoolClient,
  table: string,
  items: T[],
  options: {
    whereColumn: string; // Column to match on (e.g., 'id')
    updateColumns: string[]; // Columns to update
    returning?: string;
  }
): Promise<any[]> {
  if (items.length === 0) {
    return [];
  }

  const { whereColumn, updateColumns, returning } = options;
  const results: any[] = [];

  // Execute updates individually (could be optimized with CASE statements)
  for (const item of items) {
    const setClauses = updateColumns.map((col, index) => {
      return `${col} = $${index + 1}`;
    });
    
    const whereValue = item[whereColumn];
    const updateValues = updateColumns.map(col => item[col]);
    
    let query = `
      UPDATE ${table}
      SET ${setClauses.join(', ')}
      WHERE ${whereColumn} = $${updateColumns.length + 1}
    `;

    if (returning) {
      query += ` ${returning}`;
    }

    const result = await client.query(query, [...updateValues, whereValue]);
    if (returning) {
      results.push(...result.rows);
    }
  }

  return results;
}

/**
 * Execute batch delete operations
 */
export async function batchDelete(
  client: PoolClient,
  table: string,
  ids: string[],
  options: {
    idColumn?: string; // Default: 'id'
    returning?: string;
  } = {}
): Promise<any[]> {
  if (ids.length === 0) {
    return [];
  }

  const { idColumn = 'id', returning } = options;
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');

  let query = `
    DELETE FROM ${table}
    WHERE ${idColumn} IN (${placeholders})
  `;

  if (returning) {
    query += ` ${returning}`;
  }

  const result = await client.query(query, ids);
  return returning ? result.rows : [];
}

/**
 * Process items in parallel batches with concurrency control
 */
export async function processInParallelBatches<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  options: {
    batchSize?: number;
    concurrency?: number; // Max parallel operations
  } = {}
): Promise<Array<{ item: T; result?: R; error?: Error }>> {
  const { batchSize = 10, concurrency = 5 } = options;
  const results: Array<{ item: T; result?: R; error?: Error }> = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    
    // Process batch with concurrency limit
    const batchPromises = batch.map(async (item) => {
      try {
        const result = await processor(item);
        return { item, result };
      } catch (error: any) {
        return { item, error };
      }
    });

    // Limit concurrency
    const concurrencyLimit = Math.min(concurrency, batchPromises.length);
    const chunks: Promise<any>[] = [];
    for (let j = 0; j < batchPromises.length; j += concurrencyLimit) {
      chunks.push(Promise.all(batchPromises.slice(j, j + concurrencyLimit)));
    }

    const batchResults = await Promise.all(chunks);
    results.push(...batchResults.flat());
  }

  return results;
}

