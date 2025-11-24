/**
 * Drops Service Types
 * 
 * Centralized type definitions for drops operations.
 * Single source of truth for drops-related types.
 */

// ============================================
// Drops Operation Types
// ============================================

/**
 * Drops operation type - string literal type for better type safety
 */
export type DropsOperation = 
  | 'load_drops'
  | 'load_upcoming_drops'
  | 'load_live_drops'
  | 'load_seller_drops'
  | 'load_collection'
  | 'load_collection_stats'
  | 'load_ownership_token'
  | 'load_drop_tokens'
  | 'load_transfer_history'
  | 'load_token_activity'
  | 'load_recent_activity'
  | 'load_analytics'
  | 'load_rarity_rankings'
  | 'load_floor_price'
  | 'load_metadata'
  | 'load_contract_metadata'
  | 'load_active_listings'
  | 'create_drop'
  | 'purchase_drop'
  | 'list_token_for_sale'
  | 'purchase_secondary_listing'
  | 'cancel_listing'
  | 'transfer_token'
  | 'search_users'
  | 'lookup_user'
  | 'update_drop_statuses';

/**
 * Drops state status
 * Type-safe status enumeration for drops state machine
 */
export type DropsStatus = 
  | 'idle'
  | 'loading'
  | 'loading_drops'
  | 'loading_collection'
  | 'loading_analytics'
  | 'creating'
  | 'purchasing'
  | 'transferring'
  | 'refreshing'
  | 'success'
  | 'error';

// ============================================
// Drop Listing Types
// ============================================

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

export interface DropsResponse {
  drops: DropListing[];
  total: number;
  limit: number;
  offset: number;
}

// ============================================
// Ownership & Collection Types
// ============================================

export interface DropOwnershipToken {
  id: string;
  listingId: string;
  designSetId: string;
  ownerId: string;
  purchaseId: string;
  tokenNumber: number;
  acquiredAt: string;
  purchasePrice: number;
  createdAt: string;
  updatedAt: string;
  listing: {
    id: string;
    title: string;
    description?: string | null;
    sellerId: string;
    sellerHandle?: string | null;
    priceCredits: number;
    dropCollectionName?: string | null;
    dropRarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
    dropTraits?: Array<{ trait_type: string; value: string }> | null;
    dropStatus?: string | null;
    createdAt: string;
    designs?: Array<{
      id: string;
      name: string;
      variant_type: 'alpha' | 'beta';
      image_data_url: string;
    }>;
  };
}

export interface CollectionResponse {
  tokens: DropOwnershipToken[];
  total: number;
}

export interface CollectionStats {
  totalTokens: number;
  totalCollections: number;
  rarityBreakdown: Record<string, number>;
}

// ============================================
// Transfer & Activity Types
// ============================================

export type TransferType = 'purchase' | 'transfer' | 'gift' | 'sale';

export interface TransferRecord {
  id: string;
  ownershipId: string;
  fromOwnerId: string;
  toOwnerId: string;
  transferType: TransferType;
  transferPrice: number | null;
  transferredAt: string;
  note: string | null;
  transactionId: string | null;
}

export interface TransferHistoryResponse {
  transfers: TransferRecord[];
  total: number;
}

export type ActivityType = 'mint' | 'transfer' | 'list' | 'sale' | 'cancel' | 'offer';

export interface ActivityRecord {
  id: string;
  ownershipId: string;
  activityType: ActivityType;
  actorId: string;
  relatedUserId: string | null;
  price: number | null;
  createdAt: string;
  metadata: any | null;
}

export interface ActivityResponse {
  activities: ActivityRecord[];
  total: number;
}

// ============================================
// User Lookup Types
// ============================================

export interface UserLookupResult {
  userId: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  exists: boolean;
}

// ============================================
// Secondary Market Types
// ============================================

export interface SecondaryListing {
  id: string;
  ownershipId: string;
  sellerId: string;
  priceCredits: number;
  status: 'active' | 'sold' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  endedAt: string | null;
  buyerId: string | null;
  purchaseTransactionId: string | null;
  ownership?: {
    id: string;
    tokenNumber: number;
    listingId: string;
    designSetId: string;
    ownerId: string;
    acquiredAt: string;
    purchasePrice: number;
  };
}

export interface SecondaryListingsResponse {
  listings: SecondaryListing[];
  total: number;
}

// ============================================
// Analytics & Rarity Types
// ============================================

export interface RarityScore {
  tokenId: string;
  tokenNumber: number;
  rarityScore: number;
  traitRarity: Record<string, number>;
  overallRank: number;
}

export interface RarityRankingsResponse {
  rankings: RarityScore[];
  total: number;
}

export interface CollectionAnalytics {
  totalTokens: number;
  totalOwners: number;
  floorPrice: number | null;
  averagePrice: number | null;
  totalVolume: number;
  salesCount: number;
  rarityDistribution: Record<string, number>;
  traitDistribution: Record<string, Record<string, number>>;
}

// ============================================
// NFT Metadata Types
// ============================================

export interface DropERC721Metadata {
  name: string;
  description: string;
  image: string;
  external_url?: string;
  animation_url?: string;
  background_color?: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
    display_type?: 'string' | 'number' | 'boost_number' | 'boost_percentage' | 'date';
    max_value?: number;
  }>;
  properties?: Record<string, any>;
  royalties?: Array<{
    account: string;
    value: number;
  }>;
  foundation?: {
    version: string;
    edition?: number;
    edition_total?: number;
  };
  superrare?: {
    edition?: number;
    edition_total?: number;
    creator?: string;
  };
  knownOrigin?: {
    edition?: number;
    edition_total?: number;
    artist?: string;
  };
  zora?: {
    version?: string;
    mimeType?: string;
  };
}

export type DropMarketplaceFormat = 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora';

// ============================================
// Request/Response Types
// ============================================

export interface CreateDropRequest {
  designSetId: string;
  title: string;
  description?: string;
  priceCredits: number;
  sellerHandle?: string;
  stockLimit: number;
  tags?: string[];
  dropStartTime: string;
  dropEndTime?: string | null;
  dropTeaser?: string;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  traits?: Array<{ trait_type: string; value: string }>;
  primaryVariantType?: 'alpha' | 'beta';
}

export interface PurchaseDropRequest {
  listingId: string;
  idempotencyKey?: string;
}

export interface ListTokenForSaleRequest {
  tokenId: string;
  priceCredits: number;
}

export interface PurchaseSecondaryListingRequest {
  listingId: string;
  idempotencyKey?: string;
}

export interface TransferTokenRequest {
  tokenId: string;
  toUserId: string;
  note?: string;
}

// ============================================
// Filters & Query Types
// ============================================

export interface DropsFilters {
  status?: 'upcoming' | 'live' | 'ended' | 'all';
  sellerId?: string;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  listingId?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  offset?: number;
}

export interface CollectionFilters {
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  listingId?: string;
  limit?: number;
  offset?: number;
}

export interface TransferHistoryFilters {
  direction?: 'sent' | 'received' | 'all';
  limit?: number;
  offset?: number;
}

export interface ActivityFilters {
  activityType?: ActivityType;
  limit?: number;
  offset?: number;
}

// ============================================
// Drops State Data
// ============================================

export interface DropsState {
  drops: DropListing[];
  upcomingDrops: DropListing[];
  liveDrops: DropListing[];
  sellerDrops: Record<string, DropListing[]>;
  collection: DropOwnershipToken[];
  collectionStats: CollectionStats | null;
  ownershipTokens: Record<string, DropOwnershipToken>;
  transferHistory: Record<string, TransferRecord[]>;
  activity: ActivityRecord[];
  analytics: Record<string, CollectionAnalytics>;
  rarityRankings: Record<string, RarityScore[]>;
  floorPrices: Record<string, number | null>;
  metadata: Record<string, DropERC721Metadata>;
  secondaryListings: SecondaryListing[];
  filters: DropsFilters;
}

