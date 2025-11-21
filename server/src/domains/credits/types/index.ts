/**
 * Centralized Types for Credits Domain
 * Single Source of Truth for all credit-related types
 */

import { TransactionType } from '../constants';

// ============================================
// Wallet Types
// ============================================

export interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
  created_at: Date;
}

// ============================================
// Transaction Types
// ============================================

export type { TransactionType };

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  description?: string | null;
  related_listing_id?: string | null;
  counterparty_id?: string | null;
  created_at: Date;
}

// ============================================
// Transaction Options
// ============================================

export interface TransactionOptions {
  description?: string;
  relatedListingId?: string | null;
  counterpartyId?: string | null;
}

export interface AdjustBalanceOptions extends TransactionOptions {
  type: TransactionType;
}

// ============================================
// Wallet Summary Types
// ============================================

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
}

export interface WalletSummaryWithPurchases extends WalletSummary {
  purchases: Array<{
    id: string;
    listing_id: string;
    buyer_id: string;
    seller_id: string;
    design_set_id: string;
    credits_spent: number;
    created_at: Date;
  }>;
}

// ============================================
// Query Types
// ============================================

export interface TransactionQueryParams {
  userId: string;
  limit?: number;
  offset?: number;
  type?: TransactionType;
  startDate?: Date;
  endDate?: Date;
}

// Re-export operation result types
export * from './operationResults';

