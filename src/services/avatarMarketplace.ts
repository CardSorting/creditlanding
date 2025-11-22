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
  sortBy?: 'price' | 'created' | 'sales';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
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

