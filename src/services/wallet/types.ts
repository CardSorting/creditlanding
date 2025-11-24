/**
 * Wallet Types
 * 
 * Centralized type definitions for wallet operations.
 * Single source of truth for wallet-related types.
 */

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund';
  description?: string | null;
  related_listing_id?: string | null;
  counterparty_id?: string | null;
  created_at: string;
}

export interface BasePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  credits_spent: number;
  created_at: string;
}

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  // Marketplace-specific listings should be fetched separately
  // Card marketplace: use cardMarketplace service
  // Avatar marketplace: use avatarMarketplace service
}

/**
 * Wallet state status
 * Type-safe status enumeration for wallet state machine
 */
export type WalletStatus = 'idle' | 'loading' | 'refreshing' | 'claiming' | 'success' | 'error';

// Enum for backwards compatibility (deprecated - use type instead)
export enum WalletStatusEnum {
  IDLE = 'idle',
  LOADING = 'loading',
  REFRESHING = 'refreshing',
  CLAIMING = 'claiming',
  SUCCESS = 'success',
  ERROR = 'error',
}

/**
 * Wallet operation type - string literal type for better type safety
 */
export type WalletOperation = 'load' | 'refresh' | 'claim' | 'transaction';

/**
 * Wallet operation enum (deprecated - use type instead)
 * @deprecated Use WalletOperation type instead
 */
export enum WalletOperationEnum {
  LOAD = 'load',
  REFRESH = 'refresh',
  CLAIM = 'claim',
  TRANSACTION = 'transaction',
}

/**
 * Claim eligibility information
 */
export interface ClaimEligibility {
  canClaim: boolean;
  lastClaimTime: Date | null;
  hoursUntilNextClaim: number | null;
  nextClaimTime: Date | null;
}

/**
 * Wallet statistics
 */
export interface WalletStats {
  totalEarned: number;
  totalSpent: number;
  netBalance: number;
  salesCount: number;
  purchaseCount: number;
  grantCount: number;
  salesTotal: number;
  purchasesTotal: number;
  avgTransaction: number;
  totalTransactions: number;
}

