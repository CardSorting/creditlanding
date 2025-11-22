/**
 * Shared Wallet Service
 * 
 * Wallet operations are shared between card marketplace and avatar marketplace
 * since they both use the same credit system.
 * 
 * NOTE: This service only handles wallet/credit operations. Marketplace-specific
 * data (listings, purchases) should be fetched from their respective services.
 */

import { apiGet, apiPost } from '../utils/api';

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

/**
 * Generic purchase interface - marketplace-specific purchases should extend this
 */
export interface BasePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  credits_spent: number;
  created_at: string;
}

/**
 * Wallet Summary - contains only wallet/credit data
 * Marketplace-specific listings should be fetched separately
 */
export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  // Note: purchases and myListings are marketplace-specific
  // Card marketplace: use cardMarketplace service
  // Avatar marketplace: use avatarMarketplace service
}

/**
 * Get wallet summary (shared between card and avatar marketplaces)
 * Returns only wallet/credit data, not marketplace-specific listings
 */
export const getWalletSummary = async (): Promise<WalletSummary> => {
  return apiGet<WalletSummary>('/api/v1/marketplace/seller/wallet');
};

/**
 * Claim daily credits (shared between card and avatar marketplaces)
 */
export const claimDailyCredits = async () => {
  return apiPost('/api/v1/marketplace/seller/credits/claim');
};
