/**
 * Service Helper Utilities for Credits Domain
 */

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

