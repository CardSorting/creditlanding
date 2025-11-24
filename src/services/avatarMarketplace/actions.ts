/**
 * Avatar Marketplace Actions
 * 
 * Action creators for avatar marketplace operations.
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
  createLoadListingsSaga,
  createLoadListingsWithDataSaga,
  createCreateListingSaga,
  createPurchaseListingSaga,
  createLoadCreatorsSaga,
  createLoadMarketDataSaga,
} from './service';
import { getAvatarMarketplaceStoreActions } from './store';
import type {
  AvatarListing,
  AvatarMarketplaceFilters,
  CreateListingRequest,
  PurchaseListingRequest,
  MarketStats,
  MarketInsights,
  CreatorStats,
} from './types';

// ============================================
// Load Listings Action
// ============================================

export const loadListingsAction = createLoadAction<
  { filters?: AvatarMarketplaceFilters },
  { listings: AvatarListing[]; total: number; limit: number; offset: number }
>({
  operation: 'load_listings',
  sagaBuilder: async (input) => {
    const saga = createLoadListingsSaga(input.filters);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setListings(data.listings);
    actions.setLoadingListings(false);
  },
  updateStore: true,
});

// ============================================
// Load Listings with Data Action
// ============================================

export const loadListingsWithDataAction = createLoadAction<
  { filters?: AvatarMarketplaceFilters },
  { listings: { listings: AvatarListing[]; total: number; limit: number; offset: number }; floorPrice: number }
>({
  operation: 'load_listings',
  sagaBuilder: async (input) => {
    const saga = createLoadListingsWithDataSaga(input.filters);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setListings(data.listings.listings);
    actions.setFloorPrice(data.floorPrice);
    actions.setLoadingListings(false);
  },
  updateStore: true,
});

// ============================================
// Create Listing Action
// ============================================

export const createListingAction = createCreateAction<
  { avatarId: string } & CreateListingRequest,
  AvatarListing
>({
  operation: 'create_listing',
  sagaBuilder: async (input) => {
    const { avatarId, ...listing } = input;
    const saga = createCreateListingSaga(avatarId, listing);
    return saga;
  },
  storeAdder: (data, actions) => {
    actions.addListing(data);
    actions.setCreating(false);
  },
  optimisticKey: (input) => `create_${input.avatarId}_${Date.now()}`,
  optimistic: true,
  updateStore: true,
});

// ============================================
// Purchase Listing Action
// ============================================

export const purchaseListingAction = createLoadAction<
  { listingId: string; purchase?: PurchaseListingRequest },
  { purchaseId: string; buyerWallet: any; sellerWallet: any }
>({
  operation: 'purchase_listing',
  sagaBuilder: async (input) => {
    const saga = createPurchaseListingSaga(input.listingId, input.purchase);
    return saga;
  },
  storeUpdater: (data, actions) => {
    // Update listing status optimistically
    // The actual update will come from refreshing listings
    actions.setPurchasing(false);
    actions.setPurchaseTarget(null);
  },
  optimistic: true,
  updateStore: true,
});

// ============================================
// Load Creators Action
// ============================================

export const loadCreatorsAction = createLoadAction<
  { limit?: number },
  CreatorStats[]
>({
  operation: 'load_creators',
  sagaBuilder: async (input) => {
    const saga = createLoadCreatorsSaga(input.limit || 10);
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setTopCreators(data);
    actions.setLoadingCreators(false);
  },
  updateStore: true,
});

// ============================================
// Load Market Data Action
// ============================================

export const loadMarketDataAction = createLoadAction<
  Record<string, never>,
  { stats: MarketStats; insights: MarketInsights }
>({
  operation: 'load_market_data',
  sagaBuilder: async () => {
    const saga = createLoadMarketDataSaga();
    return saga;
  },
  storeUpdater: (data, actions) => {
    actions.setMarketStats(data.stats);
    actions.setMarketInsights(data.insights);
    actions.setLoadingMarketData(false);
  },
  updateStore: true,
});

// ============================================
// Helper Actions (Direct Store Updates)
// ============================================

/**
 * Update filters in store
 */
export function updateFiltersAction(filters: Partial<AvatarMarketplaceFilters>): void {
  const actions = getAvatarMarketplaceStoreActions();
  actions.updateFilters(filters);
}

/**
 * Reset store to initial state
 */
export function resetStoreAction(): void {
  const actions = getAvatarMarketplaceStoreActions();
  actions.reset();
}
