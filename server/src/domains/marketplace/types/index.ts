/**
 * Centralized Types for Marketplace Domain
 * All marketplace-related types are defined here for maintainability
 * 
 * Note: Status values and constants are defined in constants.ts for single source of truth
 * Types here reference those constants
 */

import { ListingStatus, TransactionType } from '../constants';

// ============================================
// Listing Types
// ============================================

export type { ListingStatus };

export interface MarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: ListingStatus;
  total_sales: number;
  stock_limit?: number | null;
  stock_available?: number | null;
  is_drop?: boolean;
  drop_start_time?: Date | null;
  drop_end_time?: Date | null;
  drop_status?: 'upcoming' | 'live' | 'ended' | null;
  drop_teaser?: string | null;
  // NFT-style metadata (drops only)
  drop_collection_name?: string | null;
  drop_rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  drop_traits?: any | null; // JSONB array of {trait_type, value} objects
  created_at: Date;
  updated_at: Date;
}

export interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

export interface MarketplaceListingWithDesigns extends MarketplaceListing {
  designs: ListingDesignPreview[];
  purchased?: boolean;
  tags?: Tag[];
  dropInfo?: DropInfo;
}

// ============================================
// Drop Info (for listings with drops)
// ============================================

export interface DropInfo {
  isDrop: boolean;
  dropStartTime?: Date | null;
  dropEndTime?: Date | null;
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

// ============================================
// Tag Types
// ============================================

export interface Tag {
  id: string;
  name: string;
  displayName: string;
  category?: string | null;
  usageCount: number;
  created_at: Date;
}

export interface TagWithListings extends Tag {
  listings: MarketplaceListingWithDesigns[];
}

// ============================================
// Wallet & Credit Types
// ============================================

export interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
}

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

export interface MarketplacePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  design_set_id: string;
  credits_spent: number;
  idempotency_key?: string | null;
  created_at: Date;
}

export interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: MarketplaceListingWithDesigns[];
}

// ============================================
// Query Types
// ============================================

export interface ListingQueryParams {
  status?: ListingStatus;
  sellerId?: string;
  listingId?: string;
  search?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  includeInactive?: boolean;
  buyerId?: string;
  sortBy?: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  cursor?: string; // For cursor-based pagination
  enableCache?: boolean; // Default: true
  cacheTTL?: number; // Default: 300 seconds (5 minutes)
  queryTimeout?: number; // Default: 30000ms (30 seconds)
}

export interface ListingQueryResult {
  listings: MarketplaceListingWithDesigns[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  performance?: {
    queryTimeMs: number;
    cacheHit: boolean;
  };
}

// ============================================
// Stock Types
// ============================================

export interface StockStatus {
  isOutOfStock: boolean;
  stockAvailable: number | null;
  stockLimit: number | null;
}

// ============================================
// Cache Types
// ============================================

export interface ListingAggregates {
  viewCount: number;
  purchaseCount: number;
  recentViewCount: number;
  recentPurchaseCount: number;
}

export interface PrecomputedListingStats {
  listingId: string;
  viewCount: number;
  purchaseCount: number;
  recentViewCount: number;
  recentPurchaseCount: number;
  lastUpdated: Date;
}

export interface SearchSuggestion {
  query: string;
  count: number;
  category?: string;
}

// ============================================
// Search Query Tracking Types
// ============================================

export interface SearchQueryEvent {
  query: string;
  userId?: string;
  timestamp: Date;
  resultsCount?: number;
}

export interface SearchQueryStats {
  query: string;
  count: number;
  uniqueUsers: number;
  avgResultsCount: number;
  lastSearched: Date;
}

