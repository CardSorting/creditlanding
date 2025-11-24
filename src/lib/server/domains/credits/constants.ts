/**
 * Centralized Constants for Credits Domain
 * Single Source of Truth for all credit-related constants
 */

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
  
  /** Default starting balance for new wallets */
  DEFAULT_STARTING_BALANCE: 250,
} as const;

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
  
  /** Default transaction history limit */
  DEFAULT_HISTORY_LIMIT: 25,
  
  /** Maximum transaction history limit */
  MAX_HISTORY_LIMIT: 100,
} as const;

// ============================================
// Error Messages
// ============================================

export const ERROR_MESSAGES = {
  DATABASE_CONNECTION_UNAVAILABLE: 'Database connection not available',
  INVALID_CREDIT_DELTA: 'Credit delta must be an integer',
  ZERO_AMOUNT: 'Amount must be non-zero',
  DAILY_CLAIM_COOLDOWN: 'You can only claim free credits once every 24 hours',
  WEEKLY_CLAIM_CAP_REACHED: 'Weekly free-credit cap reached. Try again next week.',
  FAILED_WALLET_UPDATE: 'Failed to update wallet',
  INSUFFICIENT_CREDITS_FOR_OPERATION: 'Insufficient credits for this operation',
  TRANSACTION_AMOUNT_MUST_BE_INTEGER: 'Transaction amount must be an integer',
  TRANSACTION_AMOUNT_MUST_BE_NON_ZERO: 'Transaction amount must be non-zero',
  WALLET_NOT_FOUND: 'Wallet not found',
} as const;

