/**
 * Marketplace Service - Saga Builders
 * 
 * Service layer for building marketplace sagas.
 * Provides saga builders for all marketplace operations.
 * 
 * Industry Best Practices:
 * - Single responsibility (saga building)
 * - DRY principles
 * - Consistent saga patterns
 * - Clear separation of concerns
 */

import { MarketplaceSaga, MarketplaceSagaBuilder } from './saga';
import { MarketplaceErrorFactory } from './errors';
import {
  createValidationStep,
  createFetchStep,
  createCacheCheckStep,
  createCombineStep,
  createParallelStep,
  validateRequired,
  validateStringLength,
  validateNumberRange,
} from './sagaSteps';
import type {
  MarketplaceFilters,
  CreateListingRequest,
  PurchaseListingRequest,
  SearchMetadata,
} from './types';
import {
  fetchMarketplaceListings,
  createMarketplaceListing,
  purchaseMarketplaceListing,
  getCardMarketplaceWalletSummary,
  fetchPopularTags,
} from '../cardMarketplace';
import { getMyDesigns } from '../userDesigns';
import { cardMarketplaceSearchCache } from '../../utils/cardMarketplaceSearchCache';
import { validateSearchQuery } from '../../utils/cardMarketplaceSearchValidation';
import { trackCardMarketplaceSearchQuery } from '../../utils/cardMarketplaceSearchAnalytics';

// ============================================
// Load Listings Saga
// ============================================

/**
 * Create saga for loading marketplace listings
 * Uses modern saga step builders for consistency
 */
export function createLoadListingsSaga(
  filters: MarketplaceFilters,
  metadata?: Record<string, unknown>
): MarketplaceSaga {
  const cacheParams = {
    search: filters.search || '',
    tags: filters.selectedTags.join(','),
    minPrice: filters.minPrice || '',
    maxPrice: filters.maxPrice || '',
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
  };

  return MarketplaceSagaBuilder.create('load_listings', metadata)
    // Validate search query if provided
    .addStep(createValidationStep(
      'validate_search',
      async () => {
        if (filters.search) {
          const validation = validateSearchQuery(filters.search);
          if (!validation.isValid) {
            throw MarketplaceErrorFactory.createListingLoadFailedError(
              new Error(validation.errors.join(', ')),
              { filters }
            );
          }
        }
        return true;
      },
      'Search validation failed',
      { filters }
    ))
    // Check cache
    .addStep(createCacheCheckStep(
      'check_cache',
      async () => cardMarketplaceSearchCache.get(cacheParams)
    ))
    // Fetch listings (with cache check)
    .addStep(createFetchStep(
      'fetch_listings',
      async (input: any) => {
        // If cached result exists, return it
        if (input.check_cache) {
          return {
            listings: input.check_cache,
            searchMetadata: { cached: true } as SearchMetadata,
          };
        }

        // Fetch from API
        const startTime = performance.now();
        const listings = await fetchMarketplaceListings({
          search: filters.search || undefined,
          tags: filters.selectedTags.length > 0 ? filters.selectedTags : undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
        });

        const searchTime = performance.now() - startTime;

        // Cache the result
        cardMarketplaceSearchCache.set(cacheParams, listings);

        // Track search analytics
        if (filters.search) {
          trackCardMarketplaceSearchQuery(filters.search, listings.length, Math.round(searchTime));
        }

        return {
          listings,
          searchMetadata: {
            totalResults: listings.length,
            searchTime: Math.round(searchTime),
            cached: false,
          } as SearchMetadata,
        };
      },
      { maxAttempts: 3, backoffMs: 1000 }
    ))
    .build();
}

// ============================================
// Load Initial Data Saga
// ============================================

/**
 * Create saga for loading initial marketplace data
 * Uses modern parallel step execution for better performance
 */
export function createLoadInitialDataSaga(
  metadata?: Record<string, unknown>
): MarketplaceSaga {
  return MarketplaceSagaBuilder.create('load_listings', metadata)
    // Execute all fetches in parallel for better performance
    .addStep(createParallelStep(
      'fetch_all_data',
      [
        {
          name: 'fetch_wallet',
          execute: async () => getCardMarketplaceWalletSummary(),
        },
        {
          name: 'fetch_listings',
          execute: async () => fetchMarketplaceListings(),
        },
        {
          name: 'fetch_design_sets',
          execute: async () => {
            const designs = await getMyDesigns();
            return designs.sets || [];
          },
        },
        {
          name: 'fetch_popular_tags',
          execute: async () => fetchPopularTags(20),
        },
      ],
      { maxAttempts: 3, backoffMs: 1000 }
    ))
    // Combine results
    .addStep(createCombineStep(
      'combine_results',
      async (input: any) => {
        return {
          wallet: input.fetch_all_data.fetch_wallet,
          listings: input.fetch_all_data.fetch_listings,
          designSets: input.fetch_all_data.fetch_design_sets,
          popularTags: input.fetch_all_data.fetch_popular_tags,
        };
      }
    ))
    .build();
}

// ============================================
// Create Listing Saga
// ============================================

/**
 * Create saga for creating a marketplace listing
 * Uses modern validation step builders
 */
export function createCreateListingSaga(
  request: CreateListingRequest,
  metadata?: Record<string, unknown>
): MarketplaceSaga {
  return MarketplaceSagaBuilder.create('create_listing', metadata)
    // Validate request using reusable validation step
    .addStep(createValidationStep(
      'validate_request',
      async () => {
        validateRequired('designSetId', request.designSetId);
        if (request.title) {
          validateStringLength('title', request.title, 3, 255);
        }
        validateNumberRange('priceCredits', request.priceCredits, 1, 10000);
        return true;
      },
      'Request validation failed',
      { request }
    ))
    // Create listing
    .addStep(createFetchStep(
      'create_listing',
      async () => {
        return await createMarketplaceListing({
          designSetId: request.designSetId,
          title: request.title,
          description: request.description,
          priceCredits: request.priceCredits,
          sellerHandle: request.sellerHandle,
          stockLimit: request.stockLimit,
          tags: request.tags,
        });
      },
      { maxAttempts: 3, backoffMs: 1000 }
    ))
    .build();
}

// ============================================
// Purchase Listing Saga
// ============================================

/**
 * Create saga for purchasing a marketplace listing
 * Uses modern validation step builders
 */
export function createPurchaseListingSaga(
  request: PurchaseListingRequest,
  metadata?: Record<string, unknown>
): MarketplaceSaga {
  return MarketplaceSagaBuilder.create('purchase_listing', metadata)
    // Validate request
    .addStep(createValidationStep(
      'validate_request',
      async () => {
        validateRequired('listingId', request.listingId);
        return true;
      },
      'Listing ID is required',
      { request }
    ))
    // Purchase listing
    .addStep(createFetchStep(
      'purchase_listing',
      async () => {
        const idempotencyKey = request.idempotencyKey || generateIdempotencyKey();
        return await purchaseMarketplaceListing(request.listingId, idempotencyKey);
      },
      { maxAttempts: 3, backoffMs: 1000 }
    ))
    .build();
}

// ============================================
// Load Wallet Saga
// ============================================

/**
 * Create saga for loading marketplace wallet
 * Uses modern fetch step builder
 */
export function createLoadWalletSaga(
  metadata?: Record<string, unknown>
): MarketplaceSaga {
  return MarketplaceSagaBuilder.create('load_wallet', metadata)
    .addStep(createFetchStep(
      'fetch_wallet',
      async () => getCardMarketplaceWalletSummary(),
      { maxAttempts: 3, backoffMs: 1000 }
    ))
    .build();
}

// ============================================
// Helper Functions
// ============================================

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idemp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

