/**
 * Drops Actions
 * 
 * Action creators for drops operations.
 * Uses action factories to reduce boilerplate and ensure consistency.
 * 
 * Industry Best Practices:
 * - Single source of truth for actions
 * - Consistent error handling
 * - Optimistic updates
 * - Automatic store integration
 */

import { createLoadAction, createCreateAction } from './actionFactory';
import {
  createLoadUpcomingDropsSaga,
  createLoadLiveDropsSaga,
  createLoadAllDropsSaga,
  createLoadSellerDropsSaga,
  createLoadCollectionSaga,
  createLoadCollectionWithStatsSaga,
  createLoadOwnershipTokenSaga,
  createLoadDropTokensSaga,
  createLoadTransferHistorySaga,
  createLoadUserTransferHistorySaga,
  createLoadTokenActivitySaga,
  createLoadRecentActivitySaga,
  createLoadAnalyticsSaga,
  createLoadAnalyticsWithDataSaga,
  createLoadRarityRankingsSaga,
  createLoadFloorPriceSaga,
  createLoadMetadataSaga,
  createCreateDropSaga,
  createSearchUsersSaga,
  createLookupUserSaga,
  createListTokenForSaleSaga,
  createLoadActiveListingsSaga,
  createPurchaseSecondaryListingSaga,
  createCancelListingSaga,
} from './service';
import { getDropsStoreActions } from './store';
import type {
  DropListing,
  DropOwnershipToken,
  CollectionResponse,
  CollectionStats,
  TransferRecord,
  ActivityResponse,
  CollectionAnalytics,
  RarityRankingsResponse,
  SecondaryListing,
  SecondaryListingsResponse,
  DropERC721Metadata,
  UserLookupResult,
  CreateDropRequest,
  DropsFilters,
  CollectionFilters,
} from './types';

// ============================================
// Load Drops Actions
// ============================================

export const loadUpcomingDropsAction = createLoadAction<
  { limit?: number; offset?: number },
  DropListing[]
>({
  operation: 'load_upcoming_drops',
  sagaBuilder: async (input) => {
    const saga = createLoadUpcomingDropsSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setUpcomingDrops(data);
    actions.setLoadingDrops(false);
  },
  updateStore: true,
});

export const loadLiveDropsAction = createLoadAction<
  { limit?: number; offset?: number },
  DropListing[]
>({
  operation: 'load_live_drops',
  sagaBuilder: async (input) => {
    const saga = createLoadLiveDropsSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setLiveDrops(data);
    actions.setLoadingDrops(false);
  },
  updateStore: true,
});

export const loadAllDropsAction = createLoadAction<
  { limit?: number; offset?: number },
  { upcoming: DropListing[]; live: DropListing[] }
>({
  operation: 'load_drops',
  sagaBuilder: async (input) => {
    const saga = createLoadAllDropsSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setUpcomingDrops(data.upcoming);
    actions.setLiveDrops(data.live);
    actions.setLoadingDrops(false);
  },
  updateStore: true,
});

export const loadSellerDropsAction = createLoadAction<
  { sellerId: string; limit?: number; offset?: number; status?: 'upcoming' | 'live' | 'ended' | 'all' },
  DropListing[]
>({
  operation: 'load_seller_drops',
  sagaBuilder: async (input) => {
    const saga = createLoadSellerDropsSaga(input.sellerId, {
      limit: input.limit,
      offset: input.offset,
      status: input.status,
    });
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setSellerDrops(input.sellerId, data);
    actions.setLoadingDrops(false);
  },
  updateStore: true,
});

// ============================================
// Collection Actions
// ============================================

export const loadCollectionAction = createLoadAction<
  CollectionFilters | undefined,
  CollectionResponse
>({
  operation: 'load_collection',
  sagaBuilder: async (input) => {
    const saga = createLoadCollectionSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setCollection(data.tokens);
    actions.setLoadingCollection(false);
  },
  updateStore: true,
});

export const loadCollectionWithStatsAction = createLoadAction<
  CollectionFilters | undefined,
  { collection: CollectionResponse; stats: CollectionStats }
>({
  operation: 'load_collection',
  sagaBuilder: async (input) => {
    const saga = createLoadCollectionWithStatsSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setCollection(data.collection.tokens);
    actions.setCollectionStats(data.stats);
    actions.setLoadingCollection(false);
  },
  updateStore: true,
});

export const loadOwnershipTokenAction = createLoadAction<
  { tokenId: string },
  DropOwnershipToken
>({
  operation: 'load_ownership_token',
  sagaBuilder: async (input) => {
    const saga = createLoadOwnershipTokenSaga(input.tokenId);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setOwnershipToken(data.id, data);
    actions.setLoadingCollection(false);
  },
  updateStore: true,
});

export const loadDropTokensAction = createLoadAction<
  { listingId: string; limit?: number; offset?: number },
  CollectionResponse
>({
  operation: 'load_drop_tokens',
  sagaBuilder: async (input) => {
    const saga = createLoadDropTokensSaga(input.listingId, {
      limit: input.limit,
      offset: input.offset,
    });
    return saga;
  },
  storeUpdater: (data, actions) => {
    // Tokens are part of collection, but we might want to store them separately
    actions.setLoadingCollection(false);
  },
  updateStore: true,
});

// ============================================
// Transfer & Activity Actions
// ============================================

export const loadTransferHistoryAction = createLoadAction<
  { tokenId: string },
  TransferRecord[]
>({
  operation: 'load_transfer_history',
  sagaBuilder: async (input) => {
    const saga = createLoadTransferHistorySaga(input.tokenId);
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setTransferHistory(input.tokenId, data);
  },
  updateStore: true,
});

export const loadUserTransferHistoryAction = createLoadAction<
  { direction?: 'sent' | 'received' | 'all'; limit?: number; offset?: number },
  { transfers: TransferRecord[]; total: number }
>({
  operation: 'load_transfer_history',
  sagaBuilder: async (input) => {
    const saga = createLoadUserTransferHistorySaga({
      direction: input.direction,
      limit: input.limit,
      offset: input.offset,
    });
    return saga;
  },
  storeUpdater: (data, actions) => {
    // Store transfers by tokenId if needed
    actions.setLoadingCollection(false);
  },
  updateStore: true,
});

export const loadTokenActivityAction = createLoadAction<
  { tokenId: string; limit?: number; offset?: number },
  ActivityResponse
>({
  operation: 'load_token_activity',
  sagaBuilder: async (input) => {
    const saga = createLoadTokenActivitySaga(input.tokenId, {
      limit: input.limit,
      offset: input.offset,
    });
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setActivity(data.activities);
  },
  updateStore: true,
});

export const loadRecentActivityAction = createLoadAction<
  { activityType?: 'mint' | 'transfer' | 'list' | 'sale' | 'cancel' | 'offer'; limit?: number; offset?: number },
  ActivityResponse
>({
  operation: 'load_recent_activity',
  sagaBuilder: async (input) => {
    const saga = createLoadRecentActivitySaga({
      activityType: input.activityType,
      limit: input.limit,
      offset: input.offset,
    });
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setActivity(data.activities);
  },
  updateStore: true,
});

// ============================================
// Analytics Actions
// ============================================

export const loadAnalyticsAction = createLoadAction<
  { listingId: string },
  CollectionAnalytics
>({
  operation: 'load_analytics',
  sagaBuilder: async (input) => {
    const saga = createLoadAnalyticsSaga(input.listingId);
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setAnalytics(input.listingId, data);
    actions.setLoadingAnalytics(false);
  },
  updateStore: true,
});

export const loadAnalyticsWithDataAction = createLoadAction<
  { listingId: string },
  { analytics: CollectionAnalytics; rarityRankings: RarityRankingsResponse; floorPrice: { floorPrice: number | null } }
>({
  operation: 'load_analytics',
  sagaBuilder: async (input) => {
    const saga = createLoadAnalyticsWithDataSaga(input.listingId);
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setAnalytics(input.listingId, data.analytics);
    actions.setRarityRankings(input.listingId, data.rarityRankings.rankings);
    actions.setFloorPrice(input.listingId, data.floorPrice.floorPrice);
    actions.setLoadingAnalytics(false);
  },
  updateStore: true,
});

export const loadRarityRankingsAction = createLoadAction<
  { listingId: string; limit?: number; offset?: number },
  RarityRankingsResponse
>({
  operation: 'load_rarity_rankings',
  sagaBuilder: async (input) => {
    const saga = createLoadRarityRankingsSaga(input.listingId, {
      limit: input.limit,
      offset: input.offset,
    });
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setRarityRankings(input.listingId, data.rankings);
    actions.setLoadingAnalytics(false);
  },
  updateStore: true,
});

export const loadFloorPriceAction = createLoadAction<
  { listingId: string },
  { floorPrice: number | null }
>({
  operation: 'load_floor_price',
  sagaBuilder: async (input) => {
    const saga = createLoadFloorPriceSaga(input.listingId);
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setFloorPrice(input.listingId, data.floorPrice);
    actions.setLoadingAnalytics(false);
  },
  updateStore: true,
});

// ============================================
// Metadata Actions
// ============================================

export const loadMetadataAction = createLoadAction<
  { tokenId: string; marketplace?: 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora' },
  DropERC721Metadata
>({
  operation: 'load_metadata',
  sagaBuilder: async (input) => {
    const saga = createLoadMetadataSaga(input.tokenId, input.marketplace || 'opensea');
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.setMetadata(input.tokenId, data);
  },
  updateStore: true,
});

// ============================================
// Create Drop Action
// ============================================

export const createDropAction = createCreateAction<
  CreateDropRequest,
  DropListing
>({
  operation: 'create_drop',
  sagaBuilder: async (input) => {
    const saga = createCreateDropSaga(input);
    return saga;
  },
  storeAdder: (data, actions) => {
    actions.addDrop(data);
    actions.setCreating(false);
  },
  optimisticKey: (input) => `create_${input.designSetId}_${Date.now()}`,
  optimistic: true,
  updateStore: true,
});

// ============================================
// User Lookup Actions
// ============================================

export const searchUsersAction = createLoadAction<
  { query: string; limit?: number },
  UserLookupResult[]
>({
  operation: 'search_users',
  sagaBuilder: async (input) => {
    const saga = createSearchUsersSaga(input.query, input.limit);
    return saga;
  },
  storeUpdater: (_data, actions) => {
    // User lookup results are typically not stored in the main store
    actions.setLoading(false);
  },
  updateStore: false,
});

export const lookupUserAction = createLoadAction<
  { userId: string },
  UserLookupResult
>({
  operation: 'lookup_user',
  sagaBuilder: async (input) => {
    const saga = createLookupUserSaga(input.userId);
    return saga;
  },
  storeUpdater: (_data, actions) => {
    actions.setLoading(false);
  },
  updateStore: false,
});

// ============================================
// Secondary Market Actions
// ============================================

export const listTokenForSaleAction = createCreateAction<
  { tokenId: string; priceCredits: number },
  SecondaryListing
>({
  operation: 'list_token_for_sale',
  sagaBuilder: async (input) => {
    const saga = createListTokenForSaleSaga(input.tokenId, input.priceCredits);
    return saga;
  },
  storeAdder: (data, actions) => {
    actions.addSecondaryListing(data);
  },
  optimistic: true,
  updateStore: true,
});

export const loadActiveListingsAction = createLoadAction<
  { limit?: number; offset?: number; listingId?: string; sellerId?: string; minPrice?: number; maxPrice?: number },
  SecondaryListingsResponse
>({
  operation: 'load_active_listings',
  sagaBuilder: async (input) => {
    const saga = createLoadActiveListingsSaga(input);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setSecondaryListings(data.listings);
  },
  updateStore: true,
});

export const purchaseSecondaryListingAction = createLoadAction<
  { listingId: string },
  { listing: SecondaryListing; purchase: any }
>({
  operation: 'purchase_secondary_listing',
  sagaBuilder: async (input) => {
    const saga = createPurchaseSecondaryListingSaga(input.listingId);
    return saga;
  },
  storeUpdater: (data, actions, input) => {
    actions.updateSecondaryListing(input.listingId, { status: 'sold', buyerId: data.purchase.buyerId });
    actions.setPurchasing(false);
  },
  optimistic: true,
  updateStore: true,
});

export const cancelListingAction = createLoadAction<
  { listingId: string },
  void
>({
  operation: 'cancel_listing',
  sagaBuilder: async (input) => {
    const saga = createCancelListingSaga(input.listingId);
    return saga;
  },
  storeUpdater: (_data, actions) => {
    actions.removeSecondaryListing(input.listingId);
  },
  optimistic: true,
  updateStore: true,
});

// ============================================
// Helper Actions (Direct Store Updates)
// ============================================

/**
 * Update filters in store
 */
export function updateFiltersAction(filters: Partial<DropsFilters>): void {
  const actions = getDropsStoreActions();
  actions.updateFilters(filters);
}

/**
 * Reset store to initial state
 */
export function resetStoreAction(): void {
  const actions = getDropsStoreActions();
  actions.reset();
}

