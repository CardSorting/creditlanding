/**
 * Card Marketplace Search Validation
 * 
 * Search query validation and sanitization utilities for card marketplace.
 * These can be shared with avatar marketplace as they're generic validation utilities.
 */

export interface ValidationResult {
  isValid: boolean;
  sanitized: string;
  errors: string[];
}

const MAX_QUERY_LENGTH = 200;
const MIN_QUERY_LENGTH = 1;
const MAX_WORDS = 20;

/**
 * Validate and sanitize search query
 */
export function validateSearchQuery(query: string): ValidationResult {
  const errors: string[] = [];
  let sanitized = query.trim();

  // Check length
  if (sanitized.length < MIN_QUERY_LENGTH) {
    errors.push(`Query must be at least ${MIN_QUERY_LENGTH} character`);
  }

  if (sanitized.length > MAX_QUERY_LENGTH) {
    errors.push(`Query must be no more than ${MAX_QUERY_LENGTH} characters`);
    sanitized = sanitized.substring(0, MAX_QUERY_LENGTH).trim();
  }

  // Check word count
  const words = sanitized.split(/\s+/).filter(w => w.length > 0);
  if (words.length > MAX_WORDS) {
    errors.push(`Query must contain no more than ${MAX_WORDS} words`);
    sanitized = words.slice(0, MAX_WORDS).join(' ');
  }

  // Remove excessive whitespace
  sanitized = sanitized.replace(/\s+/g, ' ').trim();

  // Remove potentially dangerous characters (SQL injection prevention)
  // Keep alphanumeric, spaces, and common punctuation
  sanitized = sanitized.replace(/[^\w\s\-'"]/g, '');

  return {
    isValid: errors.length === 0 && sanitized.length >= MIN_QUERY_LENGTH,
    sanitized,
    errors,
  };
}

/**
 * Normalize search query for consistent searching
 */
export function normalizeSearchQuery(query: string): string {
  return query
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s\-'"]/g, '');
}

/**
 * Extract search terms from query
 */
export function extractSearchTerms(query: string): string[] {
  return query
    .trim()
    .split(/\s+/)
    .filter(term => term.length > 0)
    .map(term => term.toLowerCase());
}

/**
 * Check if query is too short to be meaningful
 */
export function isQueryTooShort(query: string): boolean {
  const normalized = normalizeSearchQuery(query);
  return normalized.length < MIN_QUERY_LENGTH;
}

/**
 * Check if query is likely a typo (very short single character)
 */
export function isLikelyTypo(query: string): boolean {
  const normalized = normalizeSearchQuery(query);
  return normalized.length === 1 && /[a-z]/.test(normalized);
}

