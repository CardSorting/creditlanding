import { apiGet, apiPost } from '../utils/api';

export interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

export interface MarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: 'active' | 'paused' | 'sold_out';
  total_sales: number;
  stock_limit?: number | null;
  stock_available?: number | null;
  created_at: string;
  updated_at: string;
  designs?: ListingDesignPreview[];
  purchased?: boolean;
}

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
  design_set_id: string;
  credits_spent: number;
  created_at: string;
}

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: MarketplaceListing[];
}

export const fetchMarketplaceListings = async (params?: {
  status?: string;
  sellerId?: string;
  search?: string;
}): Promise<MarketplaceListing[]> => {
  const query = new URLSearchParams();
  if (params?.status) query.append('status', params.status);
  if (params?.sellerId) query.append('sellerId', params.sellerId);
  if (params?.search) query.append('search', params.search);

  const qs = query.toString();
  return apiGet<MarketplaceListing[]>(`/api/marketplace/listings${qs ? `?${qs}` : ''}`);
};

export const createMarketplaceListing = async (payload: {
  designSetId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
  stockLimit?: number | null;
}): Promise<MarketplaceListing> => {
  return apiPost<MarketplaceListing>('/api/marketplace/listings', payload);
};

const generateIdempotencyKey = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idemp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export const purchaseMarketplaceListing = async (listingId: string, idempotencyKey?: string) => {
  // Use new endpoint structure: /api/marketplace/listings/:listingId/purchase
  return apiPost(`/api/marketplace/listings/${listingId}/purchase`, { idempotencyKey: idempotencyKey || generateIdempotencyKey() });
};

export const getWalletSummary = async (): Promise<WalletSummary> => {
  // Use new endpoint structure: /api/marketplace/seller/wallet
  return apiGet<WalletSummary>('/api/marketplace/seller/wallet');
};

export const claimDailyCredits = async () => {
  // Use new endpoint structure: /api/marketplace/seller/credits/claim
  return apiPost('/api/marketplace/seller/credits/claim');
};
