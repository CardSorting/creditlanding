/**
 * Centralized Constants for Marketplace Domain
 * All constants are defined here for maintainability
 * Following Single Source of Truth principle
 */

// ============================================
// Price Limits
// ============================================

export const PRICE = {
  /** Minimum price for marketplace listings */
  MIN_LISTING_PRICE: 10,
  
  /** Maximum price for marketplace listings */
  MAX_LISTING_PRICE: 100_000,
} as const;

// ============================================
// Credit Claim Constants
// ============================================

export const CREDIT_CLAIM = {
  /** Amount of credits granted per daily claim */
  DAILY_CLAIM_AMOUNT: 200,
  
  /** Cooldown period in hours between daily claims */
  DAILY_CLAIM_COOLDOWN_HOURS: 24,
  
  /** Maximum credits that can be claimed per week */
  WEEKLY_CLAIM_CAP: 1200,
} as const;

// ============================================
// Pagination Defaults
// ============================================

export const PAGINATION = {
  /** Default limit for paginated queries */
  DEFAULT_LIMIT: 20,
  
  /** Default limit for listing queries */
  LISTING_LIMIT: 20,
  
  /** Default limit for tag queries */
  TAG_LIMIT: 20,
  
  /** Default limit for transaction history */
  TRANSACTION_LIMIT: 25,
  
  /** Maximum limit for any query */
  MAX_LIMIT: 100,
} as const;

// ============================================
// Status Values (Single Source of Truth)
// ============================================

export const LISTING_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  SOLD_OUT: 'sold_out',
} as const;

export type ListingStatus = typeof LISTING_STATUS[keyof typeof LISTING_STATUS];

// ============================================
// Transaction Types
// ============================================

export const TRANSACTION_TYPE = {
  PURCHASE_DEBIT: 'purchase_debit',
  SALE_CREDIT: 'sale_credit',
  CREDIT_GRANT: 'credit_grant',
  REFUND: 'refund',
} as const;

export type TransactionType = typeof TRANSACTION_TYPE[keyof typeof TRANSACTION_TYPE];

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
  DATABASE_CONNECTION_UNAVAILABLE: 'Database connection not available',
  LISTING_NOT_FOUND: 'Listing not found',
  LISTING_NOT_ACTIVE: 'Listing is not active',
  CANNOT_PURCHASE_OWN_LISTING: 'You cannot purchase your own listing',
  ALREADY_PURCHASED: 'You already purchased this design set',
  INSUFFICIENT_CREDITS: 'Insufficient credits',
  OUT_OF_STOCK: 'This listing is out of stock',
  INVALID_PRICE: 'Price must be between MIN and MAX',
  INVALID_CREDIT_DELTA: 'Credit delta must be an integer',
  ZERO_AMOUNT: 'Amount must be non-zero',
  SELLER_ID_REQUIRED: 'Seller ID is required',
  REQUIRED_FIELDS_MISSING: 'designSetId, title, and priceCredits are required',
  DAILY_CLAIM_COOLDOWN: 'You can only claim free credits once every 24 hours',
  WEEKLY_CLAIM_CAP_REACHED: 'Weekly free-credit cap reached. Try again next week.',
  FAILED_WALLET_UPDATE: 'Failed to update wallet',
  INSUFFICIENT_CREDITS_FOR_OPERATION: 'Insufficient credits for this operation',
  TRANSACTION_AMOUNT_MUST_BE_INTEGER: 'Transaction amount must be an integer',
  TRANSACTION_AMOUNT_MUST_BE_NON_ZERO: 'Transaction amount must be non-zero',
} as const;

// ============================================
// Query Fragments (Single Source of Truth)
// ============================================

export const QUERY_FRAGMENTS = {
  /** Common ORDER BY patterns */
  ORDER_BY: {
    CREATED_DESC: 'ORDER BY created_at DESC',
    CREATED_ASC: 'ORDER BY created_at ASC',
    UPDATED_DESC: 'ORDER BY updated_at DESC',
    UPDATED_ASC: 'ORDER BY updated_at ASC',
    PRICE_ASC: 'ORDER BY price_credits ASC',
    PRICE_DESC: 'ORDER BY price_credits DESC',
    SALES_DESC: 'ORDER BY total_sales DESC',
    SALES_ASC: 'ORDER BY total_sales ASC',
  },
  
  /** Common WHERE conditions */
  WHERE: {
    ACTIVE_LISTING: `status = '${LISTING_STATUS.ACTIVE}'`,
    PAUSED_LISTING: `status = '${LISTING_STATUS.PAUSED}'`,
    SOLD_OUT_LISTING: `status = '${LISTING_STATUS.SOLD_OUT}'`,
  },
  
  /** Locking clauses */
  LOCK: {
    FOR_UPDATE: 'FOR UPDATE',
    FOR_UPDATE_NOWAIT: 'FOR UPDATE NOWAIT',
    FOR_SHARE: 'FOR SHARE',
  },
  
  /** Common SELECT patterns */
  SELECT: {
    COUNT_ALL: 'SELECT COUNT(*) as count',
    COUNT_DISTINCT: (column: string) => `SELECT COUNT(DISTINCT ${column}) as count`,
  },
} as const;

// ============================================
// Sort Options
// ============================================

export const SORT_BY = {
  RELEVANCE: 'relevance',
  PRICE: 'price',
  SALES: 'sales',
  CREATED: 'created',
  UPDATED: 'updated',
} as const;

export type SortBy = typeof SORT_BY[keyof typeof SORT_BY];

export const SORT_ORDER = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export type SortOrder = typeof SORT_ORDER[keyof typeof SORT_ORDER];

