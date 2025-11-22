/**
 * Avatar Marketplace Service
 * Frontend service for avatar marketplace API calls
 */

import { apiGet, apiPost } from '../utils/api';

export interface AvatarListing {
  id: string;
  avatar_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: 'active' | 'paused' | 'sold' | 'cancelled';
  total_sales: number;
  created_at: string;
  updated_at: string;
  avatar: {
    id: string;
    userId: string;
    stylePrompt: string;
    outputImageUrl: string | null;
    status: string;
    createdAt: string;
    originalCreatorId?: string | null;
    attributionType?: string | null;
  };
}

export interface AvatarListingsResponse {
  success: boolean;
  data: {
    listings: AvatarListing[];
    total: number;
    limit: number;
    offset: number;
  };
  message: string;
}

export interface CreatorStats {
  userId: string;
  totalListings: number;
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  avatarCount: number;
  seller_handle?: string | null;
}

export interface CreateListingRequest {
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
}

export interface PurchaseListingRequest {
  idempotencyKey?: string;
}

export interface PurchaseListingResponse {
  success: boolean;
  data: {
    purchaseId: string;
    buyerWallet: any;
    sellerWallet: any;
  };
  message: string;
}

/**
 * Get avatar marketplace listings
 */
export const getAvatarListings = async (params?: {
  status?: 'active' | 'paused' | 'sold' | 'cancelled' | 'all';
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'price' | 'created' | 'sales' | 'trending' | 'volume';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  attributionType?: string[];
  originalCreatorOnly?: boolean;
}): Promise<AvatarListingsResponse['data']> => {
  const queryParams = new URLSearchParams();
  
  if (params?.status) queryParams.append('status', params.status);
  if (params?.sellerId) queryParams.append('sellerId', params.sellerId);
  if (params?.minPrice !== undefined) queryParams.append('minPrice', params.minPrice.toString());
  if (params?.maxPrice !== undefined) queryParams.append('maxPrice', params.maxPrice.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
  if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.offset) queryParams.append('offset', params.offset.toString());
  if (params?.attributionType && params.attributionType.length > 0) {
    queryParams.append('attributionType', params.attributionType.join(','));
  }
  if (params?.originalCreatorOnly) queryParams.append('originalCreatorOnly', 'true');

  const queryString = queryParams.toString();
  const endpoint = `/api/v1/gemini/avatars/marketplace${queryString ? `?${queryString}` : ''}`;

  const response = await apiGet<AvatarListingsResponse>(endpoint);
  return response.data;
};

/**
 * Create a listing for an avatar
 */
export const createAvatarListing = async (
  avatarId: string,
  listing: CreateListingRequest
): Promise<AvatarListing> => {
  const response = await apiPost<{ success: boolean; data: AvatarListing; message: string }>(
    `/api/v1/gemini/avatars/${avatarId}/list`,
    listing
  );
  return response.data;
};

/**
 * Purchase an avatar listing
 */
export const purchaseAvatarListing = async (
  listingId: string,
  purchase?: PurchaseListingRequest
): Promise<PurchaseListingResponse['data']> => {
  const response = await apiPost<PurchaseListingResponse>(
    `/api/v1/gemini/avatars/listings/${listingId}/purchase`,
    purchase || {}
  );
  return response.data;
};

/**
 * Get creator statistics
 */
export const getCreatorStats = async (userId: string): Promise<CreatorStats> => {
  const response = await apiGet<{ success: boolean; data: CreatorStats; message: string }>(
    `/api/v1/gemini/avatars/creators/${userId}/stats`
  );
  return response.data;
};

/**
 * Get top creators
 */
export const getTopCreators = async (limit: number = 10): Promise<CreatorStats[]> => {
  const response = await apiGet<{ success: boolean; data: CreatorStats[]; message: string }>(
    `/api/v1/gemini/avatars/creators/top?limit=${limit}`
  );
  return response.data;
};

/**
 * Market Analytics Types
 */
export interface MarketStats {
  totalListings: number;
  activeListings: number;
  totalVolume: number;
  totalSales: number;
  averagePrice: number;
  floorPrice: number;
  ceilingPrice: number;
  medianPrice: number;
  volume24h: number;
  volume7d: number;
  volume30d: number;
  sales24h: number;
  sales7d: number;
  sales30d: number;
  averagePrice24h: number;
  averagePrice7d: number;
  averagePrice30d: number;
}

export interface PriceHistory {
  date: string;
  price: number;
  volume: number;
  sales: number;
  floorPrice: number;
  averagePrice: number;
}

export interface TrendingAvatar {
  listingId: string;
  avatarId: string;
  title: string;
  priceCredits: number;
  salesCount: number;
  viewsCount: number;
  salesVelocity: number;
  priceChange24h: number;
  volume24h: number;
  trendingScore: number;
}

export interface MarketInsights {
  stats: MarketStats;
  trending: TrendingAvatar[];
  topMovers: {
    gainers: Array<{ listingId: string; priceChange: number; percentage: number }>;
    decliners: Array<{ listingId: string; priceChange: number; percentage: number }>;
  };
  priceHistory: PriceHistory[];
  collectionStats?: {
    byAttributionType: Record<string, { count: number; avgPrice: number; volume: number }>;
    byStyle: Record<string, { count: number; avgPrice: number; volume: number }>;
  };
}

/**
 * Get market statistics
 */
export const getMarketStats = async (): Promise<MarketStats> => {
  const response = await apiGet<{ success: boolean; data: MarketStats; message: string }>(
    '/api/v1/gemini/avatars/marketplace/stats'
  );
  return response.data;
};

/**
 * Get comprehensive market insights
 */
export const getMarketInsights = async (): Promise<MarketInsights> => {
  const response = await apiGet<{ success: boolean; data: MarketInsights; message: string }>(
    '/api/v1/gemini/avatars/marketplace/insights'
  );
  return response.data;
};

/**
 * Get trending avatars
 */
export const getTrendingAvatars = async (limit: number = 10): Promise<TrendingAvatar[]> => {
  const response = await apiGet<{ success: boolean; data: TrendingAvatar[]; message: string }>(
    `/api/v1/gemini/avatars/marketplace/trending?limit=${limit}`
  );
  return response.data;
};

/**
 * Get price history
 */
export const getPriceHistory = async (days: number = 30): Promise<PriceHistory[]> => {
  const response = await apiGet<{ success: boolean; data: PriceHistory[]; message: string }>(
    `/api/v1/gemini/avatars/marketplace/price-history?days=${days}`
  );
  return response.data;
};

/**
 * Get floor price
 */
export const getFloorPrice = async (filters?: {
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  attributionType?: string;
}): Promise<number> => {
  const queryParams = new URLSearchParams();
  if (filters?.sellerId) queryParams.append('sellerId', filters.sellerId);
  if (filters?.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
  if (filters?.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
  if (filters?.attributionType) queryParams.append('attributionType', filters.attributionType);

  const queryString = queryParams.toString();
  const endpoint = `/api/v1/gemini/avatars/marketplace/floor-price${queryString ? `?${queryString}` : ''}`;

  const response = await apiGet<{ success: boolean; data: { floorPrice: number }; message: string }>(endpoint);
  return response.data.floorPrice;
};

