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
// Status Values (Single Source of Truth)
// ============================================

export const LISTING_STATUS = {
  ACTIVE: 'active',
  SOLD: 'sold',
  CANCELLED: 'cancelled',
} as const;

export type ListingStatus = typeof LISTING_STATUS[keyof typeof LISTING_STATUS];

export const DROP_STATUS = {
  UPCOMING: 'upcoming',
  LIVE: 'live',
  ENDED: 'ended',
} as const;

export type DropStatus = typeof DROP_STATUS[keyof typeof DROP_STATUS];

export const TRANSFER_TYPE = {
  PURCHASE: 'purchase',
  TRANSFER: 'transfer',
  GIFT: 'gift',
  SALE: 'sale',
} as const;

export type TransferType = typeof TRANSFER_TYPE[keyof typeof TRANSFER_TYPE];

export const ACTIVITY_TYPE = {
  MINT: 'mint',
  TRANSFER: 'transfer',
  LIST: 'list',
  SALE: 'sale',
  CANCEL: 'cancel',
  OFFER: 'offer',
} as const;

export type ActivityType = typeof ACTIVITY_TYPE[keyof typeof ACTIVITY_TYPE];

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
  LISTING_NOT_FOUND: 'Listing not found',
  LISTING_NOT_AVAILABLE: 'Listing not found or not available',
  CANNOT_PURCHASE_OWN_LISTING: 'You cannot purchase your own listing',
  ONLY_ACTIVE_CAN_CANCEL: 'Only active listings can be cancelled',
  INSUFFICIENT_CREDITS: 'Insufficient credits',
} as const;

// ============================================
// Query Fragments (Single Source of Truth)
// ============================================

export const QUERY_FRAGMENTS = {
  /** Common ORDER BY patterns */
  ORDER_BY: {
    CREATED_DESC: 'ORDER BY created_at DESC',
    CREATED_ASC: 'ORDER BY created_at ASC',
    TRANSFERRED_DESC: 'ORDER BY transferred_at DESC',
    TRANSFERRED_ASC: 'ORDER BY transferred_at ASC',
    ACQUIRED_DESC: 'ORDER BY do.acquired_at DESC',
    TOKEN_NUMBER_ASC: 'ORDER BY token_number ASC',
    LISTING_CREATED_DESC: 'ORDER BY dol.created_at DESC',
  },
  
  /** Common WHERE conditions */
  WHERE: {
    ACTIVE_LISTING: `status = '${LISTING_STATUS.ACTIVE}'`,
    SOLD_LISTING: `status = '${LISTING_STATUS.SOLD}'`,
    CANCELLED_LISTING: `status = '${LISTING_STATUS.CANCELLED}'`,
    ACTIVE_DROP: `status = '${DROP_STATUS.LIVE}'`,
  },
  
  /** Locking clauses */
  LOCK: {
    FOR_UPDATE: 'FOR UPDATE',
    FOR_UPDATE_NOWAIT: 'FOR UPDATE NOWAIT',
  },
  
  /** Common SELECT patterns */
  SELECT: {
    COUNT_ALL: 'SELECT COUNT(*) as count',
    COUNT_DISTINCT: (column: string) => `SELECT COUNT(DISTINCT ${column}) as count`,
  },
} as const;

