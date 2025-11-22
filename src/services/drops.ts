/**
 * Drops Service
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 * 
 * All drop-related API calls use /api/v1/drops endpoints (not /api/v1/marketplace/drops)
 */

import { apiGet, apiPost, apiDelete } from '../utils/api';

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
  primaryVariantType?: 'alpha' | 'beta'; // Which variant to use as primary/preview image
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
// ============================================
// NFT Metadata APIs (ERC-721/EIP-1155 Compatible)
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

/**
 * Get ERC-721 metadata for a drop token
 */
export const getDropTokenMetadata = async (
  tokenId: string,
  marketplace: DropMarketplaceFormat = 'opensea'
): Promise<DropERC721Metadata> => {
  const response = await apiGet<DropERC721Metadata>(
    `/api/v1/drops/metadata/${tokenId}?marketplace=${marketplace}`
  );
  return response;
};

/**
 * Get contract metadata for a drop collection
 */
export const getDropContractMetadata = async (
  listingId: string
): Promise<{
  name: string;
  description: string;
  image: string;
  external_link?: string;
  seller_fee_basis_points?: number;
  fee_recipient?: string;
}> => {
  const response = await apiGet(
    `/api/v1/drops/contract-metadata/${listingId}`
  );
  return response;
};

/**
 * Get token URI for a drop token
 */
export const getDropTokenURI = async (
  tokenId: string,
  format: 'http' | 'ipfs' | 'arweave' = 'http'
): Promise<{ tokenURI: string; format: string; tokenId: string }> => {
  const response = await apiGet(
    `/api/v1/drops/token-uri/${tokenId}?format=${format}`
  );
  return response;
};

/**
 * Get contract URI for a drop collection
 */
export const getDropContractURI = async (
  listingId: string,
  format: 'http' | 'ipfs' | 'arweave' = 'http'
): Promise<{ contractURI: string; format: string; listingId: string }> => {
  const response = await apiGet(
    `/api/v1/drops/contract-uri/${listingId}?format=${format}`
  );
  return response;
};

/**
 * Get royalty information (EIP-2981)
 */
export const getDropRoyaltyInfo = async (
  tokenId: string
): Promise<{ recipient: string; percentage: number; basisPoints: number }> => {
  const response = await apiGet(
    `/api/v1/drops/royalty/${tokenId}`
  );
  return response;
};

/**
 * Convert drop metadata to different marketplace format
 */
export const convertDropMetadataFormat = async (
  tokenId: string,
  marketplace: DropMarketplaceFormat
): Promise<{ metadata: DropERC721Metadata; marketplace: string; tokenId: string }> => {
  const response = await apiPost(
    `/api/v1/drops/metadata/${tokenId}/convert`,
    { marketplace }
  );
  return response;
};

/**
 * Verify drop token ownership
 */
export const verifyDropOwnership = async (
  tokenId: string
): Promise<{ tokenId: string; userId: string; isOwner: boolean; verified: boolean }> => {
  const response = await apiGet(
    `/api/v1/drops/metadata/${tokenId}/verify`
  );
  return response;
};

export const updateDropStatuses = async (): Promise<{ updatedCount: number }> => {
  return apiPost<{ updatedCount: number }>('/api/v1/drops/update-statuses');
};

// ============================================
// NFT-Style Ownership & Collection APIs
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

/**
 * Get user's drop collection (NFT-style wallet view)
 * Uses /api/v1/drops/collection
 */
export const fetchMyCollection = async (params?: {
  limit?: number;
  offset?: number;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  listingId?: string;
}): Promise<CollectionResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  if (params?.collectionName) query.append('collectionName', params.collectionName);
  if (params?.rarity) query.append('rarity', params.rarity);
  if (params?.listingId) query.append('listingId', params.listingId);
  
  const qs = query.toString();
  return apiGet<CollectionResponse>(`/api/v1/drops/collection${qs ? `?${qs}` : ''}`);
};

/**
 * Get collection statistics
 * Uses /api/v1/drops/collection/stats
 */
export const fetchCollectionStats = async (): Promise<CollectionStats> => {
  return apiGet<CollectionStats>('/api/v1/drops/collection/stats');
};

/**
 * Get specific ownership token details
 * Uses /api/v1/drops/collection/:tokenId
 */
export const fetchOwnershipToken = async (tokenId: string): Promise<DropOwnershipToken> => {
  return apiGet<DropOwnershipToken>(`/api/v1/drops/collection/${tokenId}`);
};

/**
 * Get all tokens for a specific drop
 * Uses /api/v1/drops/:listingId/tokens
 */
export const fetchDropTokens = async (
  listingId: string,
  params?: {
    limit?: number;
    offset?: number;
  }
): Promise<CollectionResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<CollectionResponse>(`/api/v1/drops/${listingId}/tokens${qs ? `?${qs}` : ''}`);
};

// ============================================
// NFT-Style Features: Transfer & Activity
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

export interface UserLookupResult {
  userId: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  exists: boolean;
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

/**
 * Search users by username/handle (for transfer recipient lookup)
 * Uses /api/v1/drops/users/search
 */
export const searchUsers = async (query: string, limit?: number): Promise<UserLookupResult[]> => {
  const searchParams = new URLSearchParams();
  searchParams.append('q', query);
  if (limit) searchParams.append('limit', limit.toString());
  return apiGet<UserLookupResult[]>(`/api/v1/drops/users/search?${searchParams.toString()}`);
};

/**
 * Lookup user by ID (validate recipient exists)
 * Uses /api/v1/drops/users/:userId
 */
export const lookupUser = async (userId: string): Promise<UserLookupResult> => {
  return apiGet<UserLookupResult>(`/api/v1/drops/users/${userId}`);
};

/**
 * Get transfer history (provenance) for a token
 * Uses /api/v1/drops/collection/:tokenId/transfers
 * Note: Manual transfers have been removed - transfers now only occur through the secondary marketplace
 */
export const fetchTransferHistory = async (tokenId: string): Promise<TransferRecord[]> => {
  return apiGet<TransferRecord[]>(`/api/v1/drops/collection/${tokenId}/transfers`);
};

/**
 * Get user's transfer history
 * Uses /api/v1/drops/collection/transfers
 */
export const fetchUserTransferHistory = async (params?: {
  limit?: number;
  offset?: number;
  direction?: 'sent' | 'received' | 'all';
}): Promise<TransferHistoryResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  if (params?.direction) query.append('direction', params.direction);
  
  const qs = query.toString();
  return apiGet<TransferHistoryResponse>(`/api/v1/drops/collection/transfers${qs ? `?${qs}` : ''}`);
};

/**
 * Get activity feed for a token
 * Uses /api/v1/drops/collection/:tokenId/activity
 */
export const fetchTokenActivity = async (
  tokenId: string,
  params?: {
    limit?: number;
    offset?: number;
  }
): Promise<ActivityResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<ActivityResponse>(`/api/v1/drops/collection/${tokenId}/activity${qs ? `?${qs}` : ''}`);
};

/**
 * Get recent activity feed (global or user-specific)
 * Uses /api/v1/drops/activity
 */
export const fetchRecentActivity = async (params?: {
  limit?: number;
  offset?: number;
  activityType?: ActivityType;
}): Promise<ActivityResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  if (params?.activityType) query.append('activityType', params.activityType);
  
  const qs = query.toString();
  return apiGet<ActivityResponse>(`/api/v1/drops/activity${qs ? `?${qs}` : ''}`);
};

// ============================================
// NFT-Style Features: Secondary Market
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

/**
 * List an owned token for sale (secondary market)
 * Uses /api/v1/drops/collection/:tokenId/list
 */
export const listTokenForSale = async (
  tokenId: string,
  priceCredits: number
): Promise<SecondaryListing> => {
  return apiPost<SecondaryListing>(`/api/v1/drops/collection/${tokenId}/list`, { priceCredits });
};

/**
 * Get active secondary market listings
 * Uses /api/v1/drops/listings
 */
export const fetchActiveListings = async (params?: {
  limit?: number;
  offset?: number;
  listingId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<SecondaryListingsResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  if (params?.listingId) query.append('listingId', params.listingId);
  if (params?.sellerId) query.append('sellerId', params.sellerId);
  if (params?.minPrice) query.append('minPrice', params.minPrice.toString());
  if (params?.maxPrice) query.append('maxPrice', params.maxPrice.toString());
  
  const qs = query.toString();
  return apiGet<SecondaryListingsResponse>(`/api/v1/drops/listings${qs ? `?${qs}` : ''}`);
};

/**
 * Purchase a listed token from secondary market
 * Uses /api/v1/drops/listings/:listingId/purchase
 */
export const purchaseSecondaryListing = async (
  listingId: string
): Promise<{ listing: SecondaryListing; purchase: any }> => {
  return apiPost<{ listing: SecondaryListing; purchase: any }>(
    `/api/v1/drops/listings/${listingId}/purchase`,
    {}
  );
};

/**
 * Cancel a listing
 * Uses /api/v1/drops/listings/:listingId
 */
export const cancelListing = async (listingId: string): Promise<void> => {
  return apiDelete(`/api/v1/drops/listings/${listingId}`);
};

// ============================================
// NFT-Style Features: Analytics & Rarity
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

/**
 * Get collection analytics
 * Uses /api/v1/drops/:listingId/analytics
 */
export const fetchCollectionAnalytics = async (listingId: string): Promise<CollectionAnalytics> => {
  return apiGet<CollectionAnalytics>(`/api/v1/drops/${listingId}/analytics`);
};

/**
 * Get rarity score for a token
 * Uses /api/v1/drops/collection/:tokenId/rarity
 */
export const fetchTokenRarity = async (tokenId: string): Promise<RarityScore> => {
  return apiGet<RarityScore>(`/api/v1/drops/collection/${tokenId}/rarity`);
};

/**
 * Get rarity rankings for a collection
 * Uses /api/v1/drops/:listingId/rarity-rankings
 */
export const fetchRarityRankings = async (
  listingId: string,
  params?: {
    limit?: number;
    offset?: number;
  }
): Promise<RarityRankingsResponse> => {
  const query = new URLSearchParams();
  if (params?.limit) query.append('limit', params.limit.toString());
  if (params?.offset) query.append('offset', params.offset.toString());
  
  const qs = query.toString();
  return apiGet<RarityRankingsResponse>(`/api/v1/drops/${listingId}/rarity-rankings${qs ? `?${qs}` : ''}`);
};

/**
 * Get floor price for a drop collection
 * Uses /api/v1/drops/:listingId/floor-price
 */
export const fetchFloorPrice = async (listingId: string): Promise<{ floorPrice: number | null }> => {
  return apiGet<{ floorPrice: number | null }>(`/api/v1/drops/${listingId}/floor-price`);
};

