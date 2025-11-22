/**
 * Shared Wallet Service
 * 
 * Wallet operations are shared between card marketplace and avatar marketplace
 * since they both use the same credit system.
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

export interface MarketplacePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  design_set_id?: string;
  avatar_id?: string;
  credits_spent: number;
  created_at: string;
}

export interface CardMarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: 'active' | 'paused' | 'sold_out';
  total_sales: number;
  created_at: string;
  updated_at: string;
}

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: CardMarketplaceListing[];
}

/**
 * Get wallet summary (shared between card and avatar marketplaces)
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

