/**
 * Avatar Marketplace Types
 * 
 * Centralized type definitions for avatar marketplace operations.
 * Single source of truth for avatar marketplace-related types.
 */

import type { AvatarRequest } from '../avatarforge/avatarApiService';

// Re-export avatar types for convenience
export type { AvatarRequest } from '../avatarforge/avatarApiService';

// ============================================
// Avatar Marketplace Operation Types
// ============================================

/**
 * Avatar marketplace operation type - string literal type for better type safety
 */
export type AvatarMarketplaceOperation = 
  | 'load_listings'
  | 'refresh_listings'
  | 'create_listing'
  | 'purchase_listing'
  | 'update_listing'
  | 'delete_listing'
  | 'load_creators'
  | 'load_market_data'
  | 'load_my_avatars';

/**
 * Avatar marketplace state status
 * Type-safe status enumeration for avatar marketplace state machine
 */
export type AvatarMarketplaceStatus = 
  | 'idle'
  | 'loading'
  | 'loading_listings'
  | 'creating'
  | 'purchasing'
  | 'refreshing'
  | 'success'
  | 'error';

// ============================================
// Avatar Listing Types
// ============================================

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

// ============================================
// Creator Stats Types
// ============================================

export interface CreatorStats {
  userId: string;
  totalListings: number;
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  avatarCount: number;
  seller_handle?: string | null;
}

// ============================================
// Market Analytics Types
// ============================================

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

// ============================================
// Avatar Marketplace Filters
// ============================================

export interface AvatarMarketplaceFilters {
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
}

// ============================================
// Request/Response Types
// ============================================

export interface CreateListingRequest {
  avatarId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
}

export interface PurchaseListingRequest {
  listingId: string;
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

// ============================================
// Avatar Marketplace State Data
// ============================================

export interface AvatarMarketplaceState {
  listings: AvatarListing[];
  topCreators: CreatorStats[];
  myAvatars: AvatarRequest[];
  marketStats: MarketStats | null;
  marketInsights: MarketInsights | null;
  floorPrice: number | undefined;
  filters: AvatarMarketplaceFilters;
}

