/**
 * Drops Store Selectors
 * 
 * Centralized selectors for drops store state.
 * Provides computed values and derived state for better single source of truth.
 * 
 * Industry Best Practices:
 * - Memoized selectors for performance
 * - Computed values from base state
 * - Type-safe selectors
 * - Single source of truth
 * - Easy to test
 */

import type {
  DropsStoreState,
  DropListing,
  DropOwnershipToken,
  SecondaryListing,
  DropsFilters,
} from './types';

// ============================================
// Base Selectors
// ============================================

/**
 * Get all drops
 */
export function selectDrops(state: DropsStoreState): DropListing[] {
  return state.drops;
}

/**
 * Get drops by ID
 */
export function selectDropsById(state: DropsStoreState): Record<string, DropListing> {
  return state.dropsById;
}

/**
 * Get a specific drop by ID
 */
export function selectDropById(state: DropsStoreState, dropId: string): DropListing | undefined {
  return state.dropsById[dropId];
}

/**
 * Get upcoming drops
 */
export function selectUpcomingDrops(state: DropsStoreState): DropListing[] {
  return state.upcomingDrops;
}

/**
 * Get live drops
 */
export function selectLiveDrops(state: DropsStoreState): DropListing[] {
  return state.liveDrops;
}

/**
 * Get seller drops
 */
export function selectSellerDrops(state: DropsStoreState, sellerId: string): DropListing[] {
  return state.sellerDrops[sellerId] ?? [];
}

/**
 * Get collection
 */
export function selectCollection(state: DropsStoreState): DropOwnershipToken[] {
  return state.collection;
}

/**
 * Get collection by ID
 */
export function selectCollectionById(state: DropsStoreState): Record<string, DropOwnershipToken> {
  return state.collectionById;
}

/**
 * Get a specific token by ID
 */
export function selectTokenById(state: DropsStoreState, tokenId: string): DropOwnershipToken | undefined {
  return state.collectionById[tokenId] ?? state.ownershipTokens[tokenId];
}

/**
 * Get collection stats
 */
export function selectCollectionStats(state: DropsStoreState) {
  return state.collectionStats;
}

/**
 * Get secondary listings
 */
export function selectSecondaryListings(state: DropsStoreState): SecondaryListing[] {
  return state.secondaryListings;
}

/**
 * Get a specific secondary listing by ID
 */
export function selectSecondaryListingById(
  state: DropsStoreState,
  listingId: string
): SecondaryListing | undefined {
  return state.secondaryListingsById[listingId];
}

/**
 * Get filters
 */
export function selectFilters(state: DropsStoreState): DropsFilters {
  return state.filters;
}

/**
 * Get status
 */
export function selectStatus(state: DropsStoreState) {
  return state.status;
}

/**
 * Get error
 */
export function selectError(state: DropsStoreState) {
  return state.error;
}

/**
 * Get loading state
 */
export function selectLoading(state: DropsStoreState): boolean {
  return state.loading;
}

/**
 * Get specific loading states
 */
export function selectLoadingDrops(state: DropsStoreState): boolean {
  return state.loadingDrops;
}

export function selectLoadingCollection(state: DropsStoreState): boolean {
  return state.loadingCollection;
}

export function selectLoadingAnalytics(state: DropsStoreState): boolean {
  return state.loadingAnalytics;
}

export function selectCreating(state: DropsStoreState): boolean {
  return state.creating;
}

export function selectPurchasing(state: DropsStoreState): boolean {
  return state.purchasing;
}

export function selectTransferring(state: DropsStoreState): boolean {
  return state.transferring;
}

export function selectPurchaseTarget(state: DropsStoreState): string | null {
  return state.purchaseTarget;
}

// ============================================
// Computed Selectors
// ============================================

/**
 * Get all drops (upcoming + live)
 */
export function selectAllDrops(state: DropsStoreState): DropListing[] {
  return [...state.upcomingDrops, ...state.liveDrops];
}

/**
 * Get drops count
 */
export function selectDropsCount(state: DropsStoreState): number {
  return state.drops.length;
}

/**
 * Get upcoming drops count
 */
export function selectUpcomingDropsCount(state: DropsStoreState): number {
  return state.upcomingDrops.length;
}

/**
 * Get live drops count
 */
export function selectLiveDropsCount(state: DropsStoreState): number {
  return state.liveDrops.length;
}

/**
 * Get collection count
 */
export function selectCollectionCount(state: DropsStoreState): number {
  return state.collection.length;
}

/**
 * Get secondary listings count
 */
export function selectSecondaryListingsCount(state: DropsStoreState): number {
  return state.secondaryListings.length;
}

/**
 * Get drops by status
 */
export function selectDropsByStatus(
  state: DropsStoreState,
  status: 'upcoming' | 'live' | 'ended'
): DropListing[] {
  switch (status) {
    case 'upcoming':
      return state.upcomingDrops;
    case 'live':
      return state.liveDrops;
    case 'ended':
      return state.drops.filter(drop => drop.drop_status === 'ended');
    default:
      return [];
  }
}

/**
 * Get drops by seller
 */
export function selectDropsBySeller(
  state: DropsStoreState,
  sellerId: string
): DropListing[] {
  return state.sellerDrops[sellerId] ?? [];
}

/**
 * Get collection by listing ID
 */
export function selectCollectionByListingId(
  state: DropsStoreState,
  listingId: string
): DropOwnershipToken[] {
  return state.collection.filter(token => token.listingId === listingId);
}

/**
 * Get active secondary listings
 */
export function selectActiveSecondaryListings(state: DropsStoreState): SecondaryListing[] {
  return state.secondaryListings.filter(listing => listing.status === 'active');
}

/**
 * Get secondary listings by token ID
 */
export function selectSecondaryListingsByTokenId(
  state: DropsStoreState,
  tokenId: string
): SecondaryListing[] {
  return state.secondaryListings.filter(
    listing => listing.ownershipId === tokenId
  );
}

/**
 * Get analytics for a listing
 */
export function selectAnalytics(
  state: DropsStoreState,
  listingId: string
) {
  return state.analytics[listingId];
}

/**
 * Get rarity rankings for a listing
 */
export function selectRarityRankings(
  state: DropsStoreState,
  listingId: string
) {
  return state.rarityRankings[listingId] ?? [];
}

/**
 * Get floor price for a listing
 */
export function selectFloorPrice(
  state: DropsStoreState,
  listingId: string
): number | null {
  return state.floorPrices[listingId] ?? null;
}

/**
 * Get metadata for a token
 */
export function selectMetadata(
  state: DropsStoreState,
  tokenId: string
) {
  return state.metadata[tokenId];
}

/**
 * Get transfer history for a token
 */
export function selectTransferHistory(
  state: DropsStoreState,
  tokenId: string
) {
  return state.transferHistory[tokenId] ?? [];
}

/**
 * Get activity records
 */
export function selectActivity(state: DropsStoreState) {
  return state.activity;
}

/**
 * Check if a drop is being purchased
 */
export function selectIsPurchasingDrop(
  state: DropsStoreState,
  dropId: string
): boolean {
  return state.purchasing && state.purchaseTarget === dropId;
}

/**
 * Check if store has any data
 */
export function selectHasData(state: DropsStoreState): boolean {
  return (
    state.drops.length > 0 ||
    state.upcomingDrops.length > 0 ||
    state.liveDrops.length > 0 ||
    state.collection.length > 0
  );
}

/**
 * Check if store is in error state
 */
export function selectIsError(state: DropsStoreState): boolean {
  return state.status === 'error' && state.error !== null;
}

/**
 * Check if store is in loading state
 */
export function selectIsLoading(state: DropsStoreState): boolean {
  return (
    state.loading ||
    state.loadingDrops ||
    state.loadingCollection ||
    state.loadingAnalytics ||
    state.creating ||
    state.purchasing ||
    state.transferring
  );
}

/**
 * Get filtered drops based on current filters
 */
export function selectFilteredDrops(state: DropsStoreState): DropListing[] {
  const { filters } = state;
  let drops = state.drops;

  // Filter by status
  if (filters.status && filters.status !== 'all') {
    drops = selectDropsByStatus(state, filters.status);
  }

  // Filter by seller
  if (filters.sellerId) {
    drops = drops.filter(drop => drop.seller_id === filters.sellerId);
  }

  // Filter by collection name
  if (filters.collectionName) {
    drops = drops.filter(
      drop => drop.drop_collection_name === filters.collectionName
    );
  }

  // Filter by rarity
  if (filters.rarity) {
    drops = drops.filter(drop => drop.drop_rarity === filters.rarity);
  }

  // Filter by listing ID
  if (filters.listingId) {
    drops = drops.filter(drop => drop.id === filters.listingId);
  }

  // Filter by price range
  if (filters.minPrice !== undefined) {
    drops = drops.filter((drop: DropListing) => drop.price_credits >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    drops = drops.filter((drop: DropListing) => drop.price_credits <= filters.maxPrice!);
  }

  // Apply pagination
  const limit = filters.limit ?? 20;
  const offset = filters.offset ?? 0;
  return drops.slice(offset, offset + limit);
}

/**
 * Get last updated timestamp
 */
export function selectLastUpdated(state: DropsStoreState): Date | null {
  return state.lastUpdated;
}

/**
 * Get last operation
 */
export function selectLastOperation(state: DropsStoreState) {
  return state.lastOperation;
}

