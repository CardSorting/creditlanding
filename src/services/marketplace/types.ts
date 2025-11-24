/**
 * Marketplace Types
 * 
 * Centralized type definitions for marketplace operations.
 * Single source of truth for marketplace-related types.
 */

import type { CardMarketplaceListing, CardMarketplaceWalletSummary, Tag } from '../cardMarketplace';
import type { DesignSet } from '../userDesigns';

// Re-export card marketplace types for convenience
export type {
  CardMarketplaceListing,
  CardMarketplaceWalletSummary,
  Tag,
} from '../cardMarketplace';

export type { DesignSet } from '../userDesigns';

// ============================================
// Marketplace Operation Types
// ============================================

/**
 * Marketplace operation type - string literal type for better type safety
 */
export type MarketplaceOperation = 
  | 'load_listings'
  | 'refresh_listings'
  | 'create_listing'
  | 'purchase_listing'
  | 'update_listing'
  | 'delete_listing'
  | 'load_wallet'
  | 'refresh_wallet';

/**
 * Marketplace state status
 * Type-safe status enumeration for marketplace state machine
 */
export type MarketplaceStatus = 
  | 'idle'
  | 'loading'
  | 'loading_listings'
  | 'creating'
  | 'purchasing'
  | 'refreshing'
  | 'success'
  | 'error';

// ============================================
// Marketplace Filters
// ============================================

export interface MarketplaceFilters {
  search: string;
  selectedTags: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder: 'asc' | 'desc';
}

// ============================================
// Search Metadata
// ============================================

export interface SearchMetadata {
  totalResults?: number;
  searchTime?: number;
  cached?: boolean;
}

// ============================================
// Create Listing Request
// ============================================

export interface CreateListingRequest {
  designSetId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
  stockLimit?: number | null;
  tags?: string[];
}

// ============================================
// Purchase Listing Request
// ============================================

export interface PurchaseListingRequest {
  listingId: string;
  idempotencyKey?: string;
}

// ============================================
// Marketplace State Data
// ============================================

export interface MarketplaceState {
  listings: CardMarketplaceListing[];
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  popularTags: Tag[];
  filters: MarketplaceFilters;
  searchMetadata: SearchMetadata | null;
}

