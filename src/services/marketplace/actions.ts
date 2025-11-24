/**
 * Marketplace Actions - Unified Action Creators
 * 
 * Centralized action creators for marketplace operations.
 * Provides a DRY, consistent interface for all marketplace operations.
 * 
 * Industry Best Practices:
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Saga pattern integration
 * - Optimistic updates support
 * - Centralized action executor
 */

import { marketplaceStore, getMarketplaceStoreActions } from './store';
import {
  createLoadListingsSaga,
  createLoadInitialDataSaga,
  createCreateListingSaga,
  createPurchaseListingSaga,
  createLoadWalletSaga,
} from './marketplaceService';
import {
  createLoadAction,
  createCreateAction,
} from './actionFactory';
import { executeMarketplaceAction } from './actionExecutor';
import type {
  CardMarketplaceListing,
  CardMarketplaceWalletSummary,
  DesignSet,
  Tag,
  MarketplaceFilters,
  CreateListingRequest,
  PurchaseListingRequest,
  SearchMetadata,
} from './types';
import type { MarketplaceActionResult, ActionExecutorOptions } from './actionExecutor';

// ============================================
// Re-export Types
// ============================================

export type { MarketplaceActionResult } from './actionExecutor';
export type MarketplaceActionOptions = ActionExecutorOptions;

// ============================================
// Load Listings Action (Modern Implementation)
// ============================================

/**
 * Load marketplace listings with filters
 * Uses modern action factory pattern for consistency
 */
const loadListingsActionImpl = createLoadAction<
  MarketplaceFilters,
  { listings: CardMarketplaceListing[]; searchMetadata: SearchMetadata | null }
>({
  operation: 'load_listings',
  sagaBuilder: async (filters, metadata) => createLoadListingsSaga(filters, metadata),
  defaultOptions: {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  },
  storeUpdater: (data, actions) => {
    actions.setListings(data.listings);
    actions.setSearchMetadata(data.searchMetadata);
  },
});

export async function loadListingsAction(
  options: MarketplaceActionOptions & { filters?: MarketplaceFilters } = {}
): Promise<MarketplaceActionResult<{ listings: CardMarketplaceListing[]; searchMetadata: SearchMetadata | null }>> {
  const filters = options.filters || marketplaceStore.getState().filters;
  return loadListingsActionImpl(filters, options);
}

// ============================================
// Load Initial Data Action (Modern Implementation)
// ============================================

/**
 * Load initial marketplace data (listings, wallet, design sets, tags)
 * Uses modern action factory pattern for consistency
 */
const loadInitialDataActionImpl = createLoadAction<
  void,
  {
    wallet: CardMarketplaceWalletSummary;
    listings: CardMarketplaceListing[];
    designSets: DesignSet[];
    popularTags: Tag[];
  }
>({
  operation: 'load_listings',
  sagaBuilder: async (_input, metadata) => createLoadInitialDataSaga(metadata),
  defaultOptions: {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  },
  storeUpdater: (data, actions) => {
    actions.setWallet(data.wallet);
    actions.setListings(data.listings);
    actions.setDesignSets(data.designSets);
    actions.setPopularTags(data.popularTags);
  },
});

export async function loadInitialDataAction(
  options: MarketplaceActionOptions = {}
): Promise<MarketplaceActionResult<{
  wallet: CardMarketplaceWalletSummary;
  listings: CardMarketplaceListing[];
  designSets: DesignSet[];
  popularTags: Tag[];
}>> {
  return loadInitialDataActionImpl(undefined, options);
}

// ============================================
// Create Listing Action (Modern Implementation with Optimistic Updates)
// ============================================

/**
 * Create a new marketplace listing
 * Uses modern action factory pattern with optimistic updates
 */
const createListingActionImpl = createCreateAction<
  CreateListingRequest & { id?: string },
  CardMarketplaceListing
>({
  operation: 'create_listing',
  sagaBuilder: async (request, metadata) => createCreateListingSaga(request, metadata),
  defaultOptions: {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  },
  optimistic: true,
  optimisticKey: (input) => `create_${input.designSetId}_${Date.now()}`,
  storeAdder: (listing: CardMarketplaceListing, actions) => {
    // Use granular action instead of replacing all listings
    actions.addListing(listing);
    // Set creating state to false
    actions.setCreating(false);
    
    // Refresh wallet to get updated listings count (async, non-blocking)
    refreshWalletAction({ updateStore: true, throwOnError: false }).catch(() => {
      // Silently fail wallet refresh - it's not critical
    });
  },
});

export async function createListingAction(
  request: CreateListingRequest,
  options: MarketplaceActionOptions = {}
): Promise<MarketplaceActionResult<CardMarketplaceListing>> {
  const actions = getMarketplaceStoreActions();
  actions.setCreating(true);
  
  // Add optimistic update for better UX
  const optimisticKey = `create_${request.designSetId}_${Date.now()}`;
  const optimisticListing: Partial<CardMarketplaceListing> = {
    id: `temp_${optimisticKey}`,
    design_set_id: request.designSetId,
    title: request.title,
    description: request.description,
    price_credits: request.priceCredits,
    seller_handle: request.sellerHandle,
    stock_limit: request.stockLimit || null,
    stock_available: request.stockLimit || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    purchased: false,
    total_sales: 0,
    tags: request.tags?.map(tag => ({
      id: tag,
      name: tag,
      displayName: tag,
      usageCount: 0,
      created_at: new Date().toISOString(),
    })) || [],
  };
  
  actions.addOptimisticUpdate(optimisticKey, 'create', optimisticListing);
  
  try {
    const result = await createListingActionImpl(request, options);
    
    // Remove optimistic update on success
    if (result.success) {
      actions.removeOptimisticUpdate(optimisticKey);
    } else {
      actions.removeOptimisticUpdate(optimisticKey);
    }
    
    return result;
  } catch (error) {
    // Remove optimistic update on error
    actions.removeOptimisticUpdate(optimisticKey);
    throw error;
  }
}

// ============================================
// Purchase Listing Action (Modern Implementation with Optimistic Updates)
// ============================================

/**
 * Purchase a marketplace listing
 * Uses modern patterns with optimistic updates
 */
export async function purchaseListingAction(
  request: PurchaseListingRequest,
  options: MarketplaceActionOptions = {}
): Promise<MarketplaceActionResult<any>> {
  const actions = getMarketplaceStoreActions();
  const state = marketplaceStore.getState();
  
  // Get the listing to update optimistically
  const listing = state.listingsById[request.listingId];
  
  actions.setPurchasing(true);
  actions.setPurchaseTarget(request.listingId);
  
  // Add optimistic update
  const optimisticKey = `purchase_${request.listingId}_${Date.now()}`;
  if (listing) {
    const currentStock = listing.stock_available ?? null;
    actions.addOptimisticUpdate(optimisticKey, 'purchase', {
      id: listing.id,
      purchased: true,
      stock_available: currentStock !== null 
        ? Math.max(0, currentStock - 1) 
        : null,
    });
  }
  
  try {
    const result = await executeMarketplaceAction(
      'purchase_listing',
      async () => createPurchaseListingSaga(request, options.metadata),
      {
        retry: { maxAttempts: 3, enabled: true },
        updateStore: true,
        ...options,
        onSuccess: async (purchaseResult: any) => {
          actions.setPurchasing(false);
          actions.setPurchaseTarget(null);
          
          // Remove optimistic update
          actions.removeOptimisticUpdate(optimisticKey);
          
          // Update listing optimistically
          if (listing) {
            const currentStock = listing.stock_available ?? null;
            actions.updateListing(request.listingId, {
              purchased: true,
              stock_available: currentStock !== null 
                ? Math.max(0, currentStock - 1) 
                : null,
            });
          }
          
          // Refresh listings and wallet after purchase (async, non-blocking)
          Promise.all([
            refreshListingsAction({ updateStore: true, throwOnError: false }),
            refreshWalletAction({ throwOnError: false }),
          ]).catch(() => {
            // Silently fail - refresh is not critical
          });
          
          if (options.onSuccess) {
            await options.onSuccess(purchaseResult);
          }
        },
        onError: async (error) => {
          actions.setPurchasing(false);
          actions.setPurchaseTarget(null);
          
          // Remove optimistic update on error
          actions.removeOptimisticUpdate(optimisticKey);
          
          if (options.onError) {
            await options.onError(error);
          }
        },
      }
    );

    if (!result.success) {
      actions.setPurchasing(false);
      actions.setPurchaseTarget(null);
      actions.removeOptimisticUpdate(optimisticKey);
    }

    return result;
  } catch (error) {
    actions.setPurchasing(false);
    actions.setPurchaseTarget(null);
    actions.removeOptimisticUpdate(optimisticKey);
    throw error;
  }
}

// ============================================
// Load Wallet Action (Modern Implementation)
// ============================================

/**
 * Load marketplace wallet
 * Uses modern action factory pattern
 */
const loadWalletActionImpl = createLoadAction<void, CardMarketplaceWalletSummary>({
  operation: 'load_wallet',
  sagaBuilder: async (_input, metadata) => createLoadWalletSaga(metadata),
  defaultOptions: {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  },
  storeUpdater: (wallet, actions) => {
    actions.setWallet(wallet);
  },
});

export async function loadWalletAction(
  options: MarketplaceActionOptions = {}
): Promise<MarketplaceActionResult<CardMarketplaceWalletSummary>> {
  return loadWalletActionImpl(undefined, options);
}

// ============================================
// Refresh Actions
// ============================================

/**
 * Refresh marketplace listings
 */
export async function refreshListingsAction(
  options: MarketplaceActionOptions & { filters?: MarketplaceFilters } = {}
): Promise<MarketplaceActionResult<{ listings: CardMarketplaceListing[]; searchMetadata: SearchMetadata | null }>> {
  const filters = options.filters || marketplaceStore.getState().filters;
  
  const result = await loadListingsAction({
    ...options,
    metadata: {
      ...options.metadata,
      filters,
    },
  });

  // Update store with listings and search metadata
  if (result.success && result.data) {
    const actions = getMarketplaceStoreActions();
    actions.setListings(result.data.listings);
    actions.setSearchMetadata(result.data.searchMetadata);
  }

  return result;
}

/**
 * Refresh marketplace wallet
 */
export const refreshWalletAction = loadWalletAction;

// ============================================
// Reset Action
// ============================================

/**
 * Reset marketplace state
 */
export function resetMarketplaceAction(): void {
  getMarketplaceStoreActions().reset();
}

// ============================================
// Batch Actions
// ============================================

/**
 * Execute multiple marketplace operations in sequence
 */
export async function executeMarketplaceActions<T extends MarketplaceActionResult[]>(
  actions: Array<() => Promise<MarketplaceActionResult>>,
  options: MarketplaceActionOptions = {}
): Promise<T> {
  const results: MarketplaceActionResult[] = [];
  
  for (const action of actions) {
    const result = await action();
    results.push(result);
    
    // Stop on first failure if throwOnError is true
    if (!result.success && options.throwOnError) {
      break;
    }
  }
  
  return results as T;
}

