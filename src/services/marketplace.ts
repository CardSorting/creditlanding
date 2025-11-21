import { apiGet, apiPost } from '../utils/api';

export interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

export interface Tag {
  id: string;
  name: string;
  displayName: string;
  category?: string | null;
  usageCount: number;
  created_at: string;
}

export interface DropInfo {
  isDrop: boolean;
  dropStartTime?: string | null;
  dropEndTime?: string | null;
  dropStatus?: 'upcoming' | 'live' | 'ended' | null;
  dropTeaser?: string | null;
  stockLimit?: number | null;
  stockAvailable?: number | null;
  timeUntilStart?: number | null;
  timeUntilEnd?: number | null;
  isLive: boolean;
  canPurchase: boolean;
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
  is_drop?: boolean;
  drop_start_time?: string | null;
  drop_end_time?: string | null;
  drop_status?: 'upcoming' | 'live' | 'ended' | null;
  drop_teaser?: string | null;
  created_at: string;
  updated_at: string;
  designs?: ListingDesignPreview[];
  tags?: Tag[];
  purchased?: boolean;
  dropInfo?: DropInfo;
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
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}): Promise<MarketplaceListing[]> => {
  const query = new URLSearchParams();
  if (params?.status) query.append('status', params.status);
  if (params?.sellerId) query.append('sellerId', params.sellerId);
  if (params?.search) query.append('search', params.search);
  if (params?.tags && params.tags.length > 0) {
    params.tags.forEach(tag => query.append('tags', tag));
  }
  if (params?.minPrice !== undefined) query.append('minPrice', params.minPrice.toString());
  if (params?.maxPrice !== undefined) query.append('maxPrice', params.maxPrice.toString());
  if (params?.sortBy) query.append('sortBy', params.sortBy);
  if (params?.sortOrder) query.append('sortOrder', params.sortOrder);
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());

  const qs = query.toString();
  return apiGet<MarketplaceListing[]>(`/api/v1/marketplace/listings${qs ? `?${qs}` : ''}`);
};

export const fetchTags = async (params?: {
  category?: string;
  search?: string;
  limit?: number;
  sortBy?: 'name' | 'usage_count' | 'created_at';
  sortOrder?: 'asc' | 'desc';
}): Promise<Tag[]> => {
  const query = new URLSearchParams();
  if (params?.category) query.append('category', params.category);
  if (params?.search) query.append('search', params.search);
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.sortBy) query.append('sortBy', params.sortBy);
  if (params?.sortOrder) query.append('sortOrder', params.sortOrder);

  const qs = query.toString();
  return apiGet<Tag[]>(`/api/v1/marketplace/tags${qs ? `?${qs}` : ''}`);
};

export const fetchPopularTags = async (limit: number = 20): Promise<Tag[]> => {
  return apiGet<Tag[]>(`/api/v1/marketplace/tags/popular?limit=${limit}`);
};

export const createMarketplaceListing = async (payload: {
  designSetId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
  stockLimit?: number | null;
  tags?: string[];
}): Promise<MarketplaceListing> => {
  return apiPost<MarketplaceListing>('/api/v1/marketplace/listings', payload);
};

const generateIdempotencyKey = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idemp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export const purchaseMarketplaceListing = async (listingId: string, idempotencyKey?: string) => {
  return apiPost(`/api/v1/marketplace/listings/${listingId}/purchase`, { idempotencyKey: idempotencyKey || generateIdempotencyKey() });
};

export const getWalletSummary = async (): Promise<WalletSummary> => {
  return apiGet<WalletSummary>('/api/v1/marketplace/seller/wallet');
};

export const claimDailyCredits = async () => {
  return apiPost('/api/v1/marketplace/seller/credits/claim');
};

/**
 * Fetch upcoming drops (scheduled but not yet live)
 */
export const fetchUpcomingDrops = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<MarketplaceListing[]> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<MarketplaceListing[]>(`/api/v1/marketplace/drops/upcoming${qs ? `?${qs}` : ''}`);
};

/**
 * Fetch live drops (currently active)
 */
export const fetchLiveDrops = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<MarketplaceListing[]> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<MarketplaceListing[]>(`/api/v1/marketplace/drops/live${qs ? `?${qs}` : ''}`);
};

/**
 * Fetch drops by seller ID (all drops - upcoming, live, and ended)
 */
export const fetchSellerDrops = async (sellerId: string, params?: {
  limit?: number;
  offset?: number;
  status?: 'upcoming' | 'live' | 'ended' | 'all';
}): Promise<MarketplaceListing[]> => {
  const query = new URLSearchParams();
  query.append('sellerId', sellerId);
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  if (params?.status && params.status !== 'all') {
    // Filter by drop status
    query.append('dropStatus', params.status);
  }
  
  const qs = query.toString();
  // Use the listings endpoint with sellerId filter - drops will be filtered client-side or server-side
  const listings = await apiGet<MarketplaceListing[]>(`/api/v1/marketplace/listings?${qs}`);
  
  // Filter to only drops
  return listings.filter(listing => listing.is_drop === true);
};
