/**
 * Centralized Constants for NFT-Style Drop System
 * All constants are defined here for maintainability
 */

// ============================================
// Scheduling Constants
// ============================================

export const DROP_SCHEDULING = {
  /** Minimum time in advance a drop can be scheduled (1 hour) */
  MIN_ADVANCE_MS: 60 * 60 * 1000,
  
  /** Maximum time in advance a drop can be scheduled (90 days) */
  MAX_ADVANCE_MS: 90 * 24 * 60 * 60 * 1000,
  
  /** Default pagination limit for drop queries */
  DEFAULT_LIMIT: 20,
  
  /** Maximum pagination limit */
  MAX_LIMIT: 100,
} as const;

// ============================================
// Stock Limits
// ============================================

export const DROP_STOCK = {
  /** Minimum stock limit for drops */
  MIN_LIMIT: 1,
  
  /** Maximum stock limit for drops */
  MAX_LIMIT: 10000,
} as const;

// ============================================
// Pagination Defaults
// ============================================

export const PAGINATION = {
  /** Default limit for paginated queries */
  DEFAULT_LIMIT: 20,
  
  /** Default limit for activity feeds */
  ACTIVITY_LIMIT: 50,
  
  /** Default limit for transfer history */
  TRANSFER_LIMIT: 50,
  
  /** Default limit for user search */
  USER_SEARCH_LIMIT: 10,
  
  /** Maximum limit for any query */
  MAX_LIMIT: 100,
} as const;

// ============================================
// Price Validation
// ============================================

export const PRICE = {
  /** Minimum price for secondary market listings */
  MIN_PRICE: 1,
} as const;

// ============================================
// Database Transaction Settings
// ============================================

export const TRANSACTION = {
  /** Transaction isolation level for critical operations */
  ISOLATION_LEVEL: 'SERIALIZABLE' as const,
} as const;

// ============================================
// Error Messages
// ============================================

export const ERROR_MESSAGES = {
  DATABASE_POOL_UNAVAILABLE: 'Database pool not available',
  OWNERSHIP_TOKEN_NOT_FOUND: 'Ownership token not found',
  NOT_TOKEN_OWNER: 'You do not own this token',
  TOKEN_ALREADY_LISTED: 'This token is already listed for sale',
  CANNOT_TRANSFER_LISTED: 'Cannot transfer a token that is currently listed for sale. Please cancel the listing first.',
  INVALID_PRICE: 'Price must be greater than 0',
  USER_NOT_FOUND: 'User not found',
  RECIPIENT_INVALID: 'Recipient user does not exist or is invalid',
  CANNOT_TRANSFER_TO_SELF: 'Cannot transfer token to yourself',
} as const;

