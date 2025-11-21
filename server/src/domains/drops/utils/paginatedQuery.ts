/**
 * Paginated Query Utility
 * Simplifies common paginated query patterns (count + results)
 */

import { Pool } from 'pg';
import { QueryBuilder } from './queryBuilder';
import { PaginationOptions } from '../types';
import { validatePagination } from '../validators/dropValidators';
import logger from '../../../shared/utils/logger';

export interface PaginatedQueryOptions<T> {
  pool: Pool;
  baseQuery: string;
  countQuery?: string; // Optional custom count query
  queryBuilder?: QueryBuilder;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
  pagination?: PaginationOptions;
  transform?: (row: any) => T;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Execute a paginated query with automatic count
 */
export async function executePaginatedQuery<T = any>(
  options: PaginatedQueryOptions<T>
): Promise<PaginatedResult<T>> {
  const { limit, offset } = validatePagination(options.pagination);
  const builder = options.queryBuilder || QueryBuilder.create();
  const whereClause = builder.buildWhere();
  const params = builder.getParams();
  const orderBy = options.orderBy ? `ORDER BY ${options.orderBy} ${options.orderDirection || 'DESC'}` : '';
  
  // Build count query
  const countQuery = options.countQuery || options.baseQuery.replace(/SELECT.*FROM/i, 'SELECT COUNT(*) as count FROM');
  const countSql = `${countQuery} ${whereClause}`;
  
  // Build data query
  const dataSql = `${options.baseQuery} ${whereClause} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  const dataParams = [...params, limit, offset];

  try {
    // Execute count and data queries in parallel
    const [countResult, dataResult] = await Promise.all([
      options.pool.query<{ count: string }>(countSql, params),
      options.pool.query(dataSql, dataParams),
    ]);

    const total = parseInt(countResult.rows[0]?.count || '0', 10);
    const items = options.transform 
      ? dataResult.rows.map(options.transform)
      : dataResult.rows;

    return {
      items,
      total,
      limit,
      offset,
    };
  } catch (error: any) {
    logger.error('Failed to execute paginated query', {
      error: error?.message,
      sql: dataSql,
    });
    throw error;
  }
}

/**
 * Simple paginated query helper (for queries without complex WHERE clauses)
 */
export async function simplePaginatedQuery<T = any>(
  pool: Pool,
  baseQuery: string,
  pagination?: PaginationOptions,
  orderBy?: string
): Promise<PaginatedResult<T>> {
  return executePaginatedQuery({
    pool,
    baseQuery,
    pagination,
    orderBy,
  });
}

