/**
 * Avatar Marketplace Service
 * 
 * Service layer that wraps API calls with saga pattern.
 * Uses reusable step builders for consistency and DRY principles.
 */

import { apiGet, apiPost } from '../../utils/api';
import { AvatarMarketplaceSagaBuilder } from './saga';
import { createFetchStep, createParallelStep } from './sagaSteps';
import { AvatarMarketplaceErrorFactory } from './errors';
import type {
  AvatarListing,
  AvatarListingsResponse,
  CreatorStats,
  MarketStats,
  MarketInsights,
  CreateListingRequest,
  PurchaseListingRequest,
  PurchaseListingResponse,
  AvatarMarketplaceFilters,
} from './types';
import type { AvatarRequest } from '../avatarforge/avatarApiService';

// Note: API functions are implemented directly below
// All new code should use the saga-based actions from this module
// The old avatarMarketplace.ts file is now a re-export for backward compatibility

// ============================================
// API Functions (Internal)
// ============================================

async function fetchAvatarListings(filters?: AvatarMarketplaceFilters): Promise<AvatarListingsResponse['data']> {
  const queryParams = new URLSearchParams();
  
  if (filters?.status) queryParams.append('status', filters.status);
  if (filters?.sellerId) queryParams.append('sellerId', filters.sellerId);
  if (filters?.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
  if (filters?.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
  if (filters?.search) queryParams.append('search', filters.search);
  if (filters?.sortBy) queryParams.append('sortBy', filters.sortBy);
  if (filters?.sortOrder) queryParams.append('sortOrder', filters.sortOrder);
  if (filters?.limit) queryParams.append('limit', filters.limit.toString());
  if (filters?.offset) queryParams.append('offset', filters.offset.toString());
  if (filters?.attributionType && filters.attributionType.length > 0) {
    queryParams.append('attributionType', filters.attributionType.join(','));
  }
  if (filters?.originalCreatorOnly) queryParams.append('originalCreatorOnly', 'true');

  const queryString = queryParams.toString();
  const endpoint = `/api/v1/gemini/avatars/marketplace${queryString ? `?${queryString}` : ''}`;

  const response = await apiGet<AvatarListingsResponse>(endpoint);
  return response.data;
}

async function fetchCreateAvatarListing(
  avatarId: string,
  listing: CreateListingRequest
): Promise<AvatarListing> {
  const response = await apiPost<{ success: boolean; data: AvatarListing; message: string }>(
    `/api/v1/gemini/avatars/${avatarId}/list`,
    listing
  );
  return response.data;
}

async function fetchPurchaseAvatarListing(
  listingId: string,
  purchase?: PurchaseListingRequest
): Promise<PurchaseListingResponse['data']> {
  const response = await apiPost<PurchaseListingResponse>(
    `/api/v1/gemini/avatars/listings/${listingId}/purchase`,
    purchase || {}
  );
  return response.data;
}

async function fetchTopCreators(limit: number = 10): Promise<CreatorStats[]> {
  const response = await apiGet<{ success: boolean; data: CreatorStats[]; message: string }>(
    `/api/v1/gemini/avatars/creators/top?limit=${limit}`
  );
  return response.data;
}

async function fetchMarketStats(): Promise<MarketStats> {
  const response = await apiGet<{ success: boolean; data: MarketStats; message: string }>(
    '/api/v1/gemini/avatars/marketplace/stats'
  );
  return response.data;
}

async function fetchMarketInsights(): Promise<MarketInsights> {
  const response = await apiGet<{ success: boolean; data: MarketInsights; message: string }>(
    '/api/v1/gemini/avatars/marketplace/insights'
  );
  return response.data;
}

async function fetchFloorPrice(filters?: {
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  attributionType?: string;
}): Promise<number> {
  const queryParams = new URLSearchParams();
  if (filters?.sellerId) queryParams.append('sellerId', filters.sellerId);
  if (filters?.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
  if (filters?.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
  if (filters?.attributionType) queryParams.append('attributionType', filters.attributionType);

  const queryString = queryParams.toString();
  const endpoint = `/api/v1/gemini/avatars/marketplace/floor-price${queryString ? `?${queryString}` : ''}`;

  const response = await apiGet<{ success: boolean; data: { floorPrice: number }; message: string }>(endpoint);
  return response.data.floorPrice;
}

// ============================================
// Saga Builders
// ============================================

/**
 * Create saga for loading avatar listings
 */
export function createLoadListingsSaga(filters?: AvatarMarketplaceFilters) {
  return AvatarMarketplaceSagaBuilder.create('load_listings', { filters })
    .addStep(
      createFetchStep('fetch_listings', async () => {
        return await fetchAvatarListings(filters);
      })
    )
    .build();
}

/**
 * Create saga for loading listings with parallel data
 */
export function createLoadListingsWithDataSaga(filters?: AvatarMarketplaceFilters) {
  return AvatarMarketplaceSagaBuilder.create('load_listings', { filters })
    .addStep(
      createParallelStep(
        'fetch_all_data',
        [
          {
            name: 'listings',
            execute: async () => fetchAvatarListings(filters),
          },
          {
            name: 'floorPrice',
            execute: async () => fetchFloorPrice({
              minPrice: filters?.minPrice,
              maxPrice: filters?.maxPrice,
              attributionType: filters?.attributionType?.[0],
            }),
          },
        ],
        { maxAttempts: 3, backoffMs: 1000 }
      )
    )
    .build();
}

/**
 * Create saga for creating a listing
 */
export function createCreateListingSaga(avatarId: string, listing: CreateListingRequest) {
  return AvatarMarketplaceSagaBuilder.create('create_listing', { avatarId, listing })
    .addStep(
      createFetchStep('create_listing', async () => {
        return await fetchCreateAvatarListing(avatarId, listing);
      })
    )
    .build();
}

/**
 * Create saga for purchasing a listing
 */
export function createPurchaseListingSaga(listingId: string, purchase?: PurchaseListingRequest) {
  return AvatarMarketplaceSagaBuilder.create('purchase_listing', { listingId, purchase })
    .addStep(
      createFetchStep('purchase_listing', async () => {
        return await fetchPurchaseAvatarListing(listingId, purchase);
      })
    )
    .build();
}

/**
 * Create saga for loading top creators
 */
export function createLoadCreatorsSaga(limit: number = 10) {
  return AvatarMarketplaceSagaBuilder.create('load_creators', { limit })
    .addStep(
      createFetchStep('fetch_creators', async () => {
        return await fetchTopCreators(limit);
      })
    )
    .build();
}

/**
 * Create saga for loading market data (stats and insights in parallel)
 */
export function createLoadMarketDataSaga() {
  return AvatarMarketplaceSagaBuilder.create('load_market_data')
    .addStep(
      createParallelStep(
        'fetch_market_data',
        [
          {
            name: 'stats',
            execute: async () => fetchMarketStats(),
          },
          {
            name: 'insights',
            execute: async () => fetchMarketInsights(),
          },
        ],
        { maxAttempts: 3, backoffMs: 1000 }
      )
    )
    .build();
}

