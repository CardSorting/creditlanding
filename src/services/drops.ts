/**
 * Drops Service
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 * 
 * All drop-related API calls use /api/v1/drops endpoints (not /api/v1/marketplace/drops)
 */

import { apiGet, apiPost } from '../utils/api';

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
  // NFT-style metadata
  collectionName?: string | null;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  traits?: Array<{ trait_type: string; value: string }> | null;
}

export interface DropListing {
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
  // NFT-style metadata
  drop_collection_name?: string | null;
  drop_rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  drop_traits?: Array<{ trait_type: string; value: string }> | null;
  created_at: string;
  updated_at: string;
  designs?: Array<{
    id: string;
    name: string;
    variant_type: 'alpha' | 'beta';
    image_data_url: string;
  }>;
  tags?: Array<{
    id: string;
    name: string;
    displayName: string;
  }>;
  purchased?: boolean;
  dropInfo?: DropInfo;
}

/**
 * Fetch upcoming drops (scheduled but not yet live)
 * Uses /api/v1/drops/upcoming (separate from marketplace)
 */
export const fetchUpcomingDrops = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<DropListing[]> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<DropListing[]>(`/api/v1/drops/upcoming${qs ? `?${qs}` : ''}`);
};

/**
 * Fetch live drops (currently active)
 * Uses /api/v1/drops/live (separate from marketplace)
 */
export const fetchLiveDrops = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<DropListing[]> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<DropListing[]>(`/api/v1/drops/live${qs ? `?${qs}` : ''}`);
};

/**
 * Fetch drops by seller ID (all drops - upcoming, live, and ended)
 * Returns only unique drops (one per design_set_id) - mirroring NFT mint uniqueness
 * Uses /api/v1/drops/seller/:sellerId (separate from marketplace)
 */
export const fetchSellerDrops = async (sellerId: string, params?: {
  limit?: number;
  offset?: number;
  status?: 'upcoming' | 'live' | 'ended' | 'all';
}): Promise<DropListing[]> => {
  const query = new URLSearchParams();
  if (params?.status && params.status !== 'all') {
    query.append('status', params.status);
  }
  
  const qs = query.toString();
  // Use dedicated drops endpoint (separate from marketplace)
  return apiGet<DropListing[]>(`/api/v1/drops/seller/${sellerId}${qs ? `?${qs}` : ''}`);
};

/**
 * Create a new drop
 * Uses marketplace listing creation endpoint but with drop-specific fields
 * Note: Drops are still stored in marketplace_listings table but managed separately
 */
export const createDrop = async (payload: {
  designSetId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
  stockLimit: number; // Required for drops
  tags?: string[];
  // Drop-specific fields
  dropStartTime: string; // ISO datetime string
  dropEndTime?: string | null;
  dropTeaser?: string;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  traits?: Array<{ trait_type: string; value: string }>;
}): Promise<DropListing> => {
  // Still uses marketplace endpoint but with isDrop flag
  // This maintains data consistency while keeping systems separate
  return apiPost<DropListing>('/api/v1/marketplace/listings', {
    ...payload,
    isDrop: true,
  });
};

/**
 * Update drop statuses (admin/manual trigger)
 * Uses /api/v1/drops/update-statuses
 */
export const updateDropStatuses = async (): Promise<{ updatedCount: number }> => {
  return apiPost<{ updatedCount: number }>('/api/v1/drops/update-statuses');
};

