/**
 * Card Marketplace Service
 * 
 * Frontend service for card/design set marketplace API calls.
 * This is separate from the avatar marketplace.
 */

import { apiGet, apiPost, apiPatch, apiDelete } from '../utils/api';
import type { WalletSummary, CreditTransaction } from './wallet/types';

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

// Legacy export for backward compatibility during migration
export type MarketplaceListing = CardMarketplaceListing;

/**
 * Card Marketplace Purchase
 * Separate from avatar marketplace purchases
 */
export interface CardMarketplacePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  design_set_id: string;
  credits_spent: number;
  created_at: string;
}

// Legacy export for backward compatibility
export type MarketplacePurchase = CardMarketplacePurchase;

/**
 * Card Marketplace Wallet Summary
 * Extends the base wallet summary with card marketplace-specific data
 */
export interface CardMarketplaceWalletSummary extends WalletSummary {
  purchases: CardMarketplacePurchase[];
  myListings: CardMarketplaceListing[];
}

export interface ListingRecommendation {
  listing: CardMarketplaceListing;
  score: number;
  reason: string;
  type: 'collaborative' | 'content' | 'hybrid' | 'trending';
}

export interface RecommendationsResponse {
  recommendations: ListingRecommendation[];
  type: string;
  count: number;
}

export const fetchRecommendations = async (params?: {
  listingId?: string;
  type?: 'hybrid' | 'collaborative' | 'content' | 'trending' | 'personalized';
  limit?: number;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  sellers?: string[];
}): Promise<RecommendationsResponse> => {
  const queryParams = new URLSearchParams();
  if (params?.listingId) queryParams.append('listingId', params.listingId);
  if (params?.type) queryParams.append('type', params.type);
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.tags) params.tags.forEach(tag => queryParams.append('tags', tag));
  if (params?.minPrice) queryParams.append('minPrice', params.minPrice.toString());
  if (params?.maxPrice) queryParams.append('maxPrice', params.maxPrice.toString());
  if (params?.sellers) params.sellers.forEach(seller => queryParams.append('sellers', seller));

  const response = await apiGet<{ success: boolean; data: RecommendationsResponse }>(
    `/api/v1/marketplace/recommendations?${queryParams.toString()}`
  );
  return response.data;
};

export const fetchListingRecommendations = async (
  listingId: string,
  limit?: number
): Promise<RecommendationsResponse> => {
  const queryParams = new URLSearchParams();
  if (limit) queryParams.append('limit', limit.toString());

  const response = await apiGet<{ success: boolean; data: RecommendationsResponse }>(
    `/api/v1/marketplace/recommendations/for-listing/${listingId}?${queryParams.toString()}`
  );
  return response.data;
};

export const fetchTrendingListings = async (limit?: number): Promise<RecommendationsResponse> => {
  const queryParams = new URLSearchParams();
  if (limit) queryParams.append('limit', limit.toString());

  const response = await apiGet<{ success: boolean; data: RecommendationsResponse }>(
    `/api/v1/marketplace/recommendations/trending?${queryParams.toString()}`
  );
  return response.data;
};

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
}): Promise<CardMarketplaceListing[]> => {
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
  return apiGet<CardMarketplaceListing[]>(`/api/v1/marketplace/listings${qs ? `?${qs}` : ''}`);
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
}): Promise<CardMarketplaceListing> => {
  return apiPost<CardMarketplaceListing>('/api/v1/marketplace/listings', payload);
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

/**
 * Get card marketplace wallet summary (includes card-specific listings and purchases)
 * This extends the base wallet summary with card marketplace data
 */
export const getCardMarketplaceWalletSummary = async (): Promise<CardMarketplaceWalletSummary> => {
  return apiGet<CardMarketplaceWalletSummary>('/api/v1/marketplace/seller/wallet');
};

/**
 * Update a marketplace listing
 * Updates listing details such as title, description, price, status, or stock limit
 */
export const updateMarketplaceListing = async (
  listingId: string,
  updates: {
    title?: string;
    description?: string;
    priceCredits?: number;
    status?: 'active' | 'paused' | 'sold_out';
    stockLimit?: number | null;
    tags?: string[];
  }
): Promise<CardMarketplaceListing> => {
  return apiPatch<CardMarketplaceListing>(`/api/v1/creators/listings/${listingId}`, updates);
};

/**
 * Delete a marketplace listing (soft delete)
 */
export const deleteMarketplaceListing = async (listingId: string): Promise<void> => {
  return apiDelete(`/api/v1/creators/listings/${listingId}`);
};

/**
 * Bulk update listing statuses (pause/resume multiple listings)
 */
export const bulkUpdateListingStatus = async (
  listingIds: string[],
  status: 'active' | 'paused'
): Promise<{ updated: number; failed: number }> => {
  return apiPost<{ updated: number; failed: number }>(
    '/api/v1/creators/listings/bulk-update-status',
    { listingIds, status }
  );
};

// Re-export shared wallet types (use modern wallet module)
export type { WalletSummary, CreditTransaction } from './wallet/types';

// Note: For wallet operations (load, claim, etc.), use the modern wallet actions:
// import { loadWalletAction, claimCreditsAction } from './wallet/actions';
// Or use the React hooks:
// import { useWallet, useWalletOperations } from '../contexts/WalletContext';

// Note: For backward compatibility, components can still use WalletSummary
// but should migrate to CardMarketplaceWalletSummary for type safety

// DROP FUNCTIONS MOVED TO src/services/drops.ts
// Drops are now a separate system from marketplace
// Use: import { fetchUpcomingDrops, fetchLiveDrops, fetchSellerDrops } from '../services/drops';
