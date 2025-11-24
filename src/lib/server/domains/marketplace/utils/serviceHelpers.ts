/**
 * Service Helper Utilities
 * Common patterns and utilities for marketplace services
 */

import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

/**
 * Execute a service operation with standardized error handling
 */
export async function withServiceErrorHandling<T>(
  operation: () => Promise<T>,
  context: {
    operation: string;
    [key: string]: any;
  }
): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    logger.error(`Failed to ${context.operation}`, {
      ...context,
      error: error?.message,
      stack: error?.stack,
    });

    // Re-throw known errors, wrap unknown errors
    if (error instanceof InternalServerError || 
        error.name === 'BadRequestError' ||
        error.name === 'NotFoundError' ||
        error.name === 'UnauthorizedError') {
      throw error;
    }

    throw new InternalServerError(`Failed to ${context.operation}`);
  }
}

/**
 * Parse count result from database
 */
export function parseCount(result: { count: string }[]): number {
  return parseInt(result[0]?.count || '0', 10);
}

/**
 * Safe parse integer with default
 */
export function safeParseInt(value: string | null | undefined, defaultValue: number = 0): number {
  if (!value) return defaultValue;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Safe parse float with default
 */
export function safeParseFloat(value: string | null | undefined, defaultValue: number = 0): number {
  if (!value) return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Build ORDER BY clause
 */
export function buildOrderBy(
  orderBy?: string,
  direction: 'ASC' | 'DESC' = 'DESC'
): string {
  if (!orderBy) return '';
  return `ORDER BY ${orderBy} ${direction}`;
}

/**
 * Build LIMIT and OFFSET clause
 */
export function buildLimitOffset(limit: number, offset: number = 0): string {
  return `LIMIT ${limit} OFFSET ${offset}`;
}

/**
 * Normalize pagination parameters
 */
export function normalizePagination(
  limit?: number | string | null,
  offset?: number | string | null,
  defaultLimit: number = 20,
  maxLimit: number = 100
): { limit: number; offset: number } {
  const parsedLimit = limit 
    ? Math.min(Math.max(parseInt(String(limit), 10) || defaultLimit, 1), maxLimit)
    : defaultLimit;
  
  const parsedOffset = offset 
    ? Math.max(parseInt(String(offset), 10) || 0, 0)
    : 0;
  
  return { limit: parsedLimit, offset: parsedOffset };
}

/**
 * Check if a value is a valid UUID
 */
export function isValidUuid(value: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Ensure a value is not null/undefined
 */
export function requireValue<T>(value: T | null | undefined, errorMessage: string): T {
  if (value === null || value === undefined) {
    throw new Error(errorMessage);
  }
  return value;
}

