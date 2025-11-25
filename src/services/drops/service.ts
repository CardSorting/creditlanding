/**
 * Drops Service
 * 
 * Service layer that wraps API calls with saga pattern.
 * Uses reusable step builders for consistency and DRY principles.
 */

import { apiGet, apiPost, apiDelete } from '../../utils/api';
import { DropsSagaBuilder } from './saga';
import { createFetchStep, createParallelStep } from './sagaSteps';
import {
  buildDropsQuery,
  buildCollectionQuery,
  buildTransferHistoryQuery,
  buildActivityQuery,
  buildSecondaryListingsQuery,
  buildUserSearchQuery,
  buildMetadataQuery,
} from './queryBuilder';
import type {
  DropListing,
  DropOwnershipToken,
  CollectionResponse,
  CollectionStats,
  TransferRecord,
  ActivityResponse,
  CollectionAnalytics,
  RarityScore,
  RarityRankingsResponse,
  SecondaryListing,
  SecondaryListingsResponse,
  DropERC721Metadata,
  UserLookupResult,
  CreateDropRequest,
  CollectionFilters,
  TransferHistoryFilters,
  ActivityFilters,
} from './types';

// ============================================
// API Functions (Internal)
// ============================================

async function fetchUpcomingDrops(params?: { limit?: number; offset?: number }): Promise<DropListing[]> {
  const query = buildDropsQuery(params);
  return apiGet<DropListing[]>(`/api/v1/drops/upcoming${query}`);
}

async function fetchLiveDrops(params?: { limit?: number; offset?: number }): Promise<DropListing[]> {
  const query = buildDropsQuery(params);
  return apiGet<DropListing[]>(`/api/v1/drops/live${query}`);
}

async function fetchSellerDrops(
  sellerId: string,
  params?: { limit?: number; offset?: number; status?: 'upcoming' | 'live' | 'ended' | 'all' }
): Promise<DropListing[]> {
  const query = buildDropsQuery(params);
  return apiGet<DropListing[]>(`/api/v1/drops/seller/${sellerId}${query}`);
}

async function fetchMyCollection(params?: CollectionFilters): Promise<CollectionResponse> {
  const query = buildCollectionQuery(params);
  return apiGet<CollectionResponse>(`/api/v1/drops/collection${query}`);
}

async function fetchCollectionStats(): Promise<CollectionStats> {
  return apiGet<CollectionStats>('/api/v1/drops/collection/stats');
}

async function fetchOwnershipToken(tokenId: string): Promise<DropOwnershipToken> {
  return apiGet<DropOwnershipToken>(`/api/v1/drops/collection/${tokenId}`);
}

async function fetchDropTokens(
  listingId: string,
  params?: { limit?: number; offset?: number }
): Promise<CollectionResponse> {
  const query = buildCollectionQuery(params);
  return apiGet<CollectionResponse>(`/api/v1/drops/${listingId}/tokens${query}`);
}

async function fetchTransferHistory(tokenId: string): Promise<TransferRecord[]> {
  return apiGet<TransferRecord[]>(`/api/v1/drops/collection/${tokenId}/transfers`);
}

async function fetchUserTransferHistory(params?: TransferHistoryFilters): Promise<{ transfers: TransferRecord[]; total: number }> {
  const query = buildTransferHistoryQuery(params);
  return apiGet<{ transfers: TransferRecord[]; total: number }>(`/api/v1/drops/collection/transfers${query}`);
}

async function fetchTokenActivity(
  tokenId: string,
  params?: { limit?: number; offset?: number }
): Promise<ActivityResponse> {
  const query = buildActivityQuery(params);
  return apiGet<ActivityResponse>(`/api/v1/drops/collection/${tokenId}/activity${query}`);
}

async function fetchRecentActivity(params?: ActivityFilters): Promise<ActivityResponse> {
  const query = buildActivityQuery(params);
  return apiGet<ActivityResponse>(`/api/v1/drops/activity${query}`);
}

async function fetchCollectionAnalytics(listingId: string): Promise<CollectionAnalytics> {
  return apiGet<CollectionAnalytics>(`/api/v1/drops/${listingId}/analytics`);
}

// Unused function - kept for future use
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _fetchTokenRarity(tokenId: string): Promise<RarityScore> {
  return apiGet<RarityScore>(`/api/v1/drops/collection/${tokenId}/rarity`);
}

async function fetchRarityRankings(
  listingId: string,
  params?: { limit?: number; offset?: number }
): Promise<RarityRankingsResponse> {
  const query = buildCollectionQuery(params);
  return apiGet<RarityRankingsResponse>(`/api/v1/drops/${listingId}/rarity-rankings${query}`);
}

async function fetchFloorPrice(listingId: string): Promise<{ floorPrice: number | null }> {
  return apiGet<{ floorPrice: number | null }>(`/api/v1/drops/${listingId}/floor-price`);
}

async function fetchDropTokenMetadata(
  tokenId: string,
  marketplace: 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora' = 'opensea'
): Promise<DropERC721Metadata> {
  const query = buildMetadataQuery(marketplace);
  return apiGet<DropERC721Metadata>(`/api/v1/drops/metadata/${tokenId}${query}`);
}

// Unused function - kept for future use
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function _fetchDropContractMetadata(listingId: string): Promise<{
  name: string;
  description: string;
  image: string;
  external_link?: string;
  seller_fee_basis_points?: number;
  fee_recipient?: string;
}> {
  return apiGet(`/api/v1/drops/contract-metadata/${listingId}`);
}

async function createDrop(payload: CreateDropRequest): Promise<DropListing> {
  return apiPost<DropListing>('/api/v1/marketplace/listings', {
    ...payload,
    isDrop: true,
  });
}

async function searchUsers(query: string, limit?: number): Promise<UserLookupResult[]> {
  const queryString = buildUserSearchQuery(query, limit);
  return apiGet<UserLookupResult[]>(`/api/v1/drops/users/search${queryString}`);
}

async function lookupUser(userId: string): Promise<UserLookupResult> {
  return apiGet<UserLookupResult>(`/api/v1/drops/users/${userId}`);
}

async function listTokenForSale(tokenId: string, priceCredits: number): Promise<SecondaryListing> {
  return apiPost<SecondaryListing>(`/api/v1/drops/collection/${tokenId}/list`, { priceCredits });
}

async function fetchActiveListings(params?: {
  limit?: number;
  offset?: number;
  listingId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<SecondaryListingsResponse> {
  const query = buildSecondaryListingsQuery(params);
  return apiGet<SecondaryListingsResponse>(`/api/v1/drops/listings${query}`);
}

async function purchaseSecondaryListing(listingId: string): Promise<{ listing: SecondaryListing; purchase: any }> {
  return apiPost<{ listing: SecondaryListing; purchase: any }>(`/api/v1/drops/listings/${listingId}/purchase`, {});
}

async function cancelListing(listingId: string): Promise<void> {
  return apiDelete(`/api/v1/drops/listings/${listingId}`);
}

// ============================================
// Saga Builders
// ============================================

/**
 * Create saga for loading upcoming drops
 */
export function createLoadUpcomingDropsSaga(params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_upcoming_drops', { params })
    .addStep(
      createFetchStep('fetch_upcoming_drops', async () => {
        return await fetchUpcomingDrops(params);
      })
    )
    .build();
}

/**
 * Create saga for loading live drops
 */
export function createLoadLiveDropsSaga(params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_live_drops', { params })
    .addStep(
      createFetchStep('fetch_live_drops', async () => {
        return await fetchLiveDrops(params);
      })
    )
    .build();
}

/**
 * Create saga for loading both upcoming and live drops in parallel
 */
export function createLoadAllDropsSaga(params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_drops', { params })
    .addStep(
      createParallelStep(
        'fetch_all_drops',
        [
          {
            name: 'upcoming',
            execute: async () => fetchUpcomingDrops(params),
          },
          {
            name: 'live',
            execute: async () => fetchLiveDrops(params),
          },
        ],
        { maxAttempts: 3, backoffMs: 1000 }
      )
    )
    .build();
}

/**
 * Create saga for loading seller drops
 */
export function createLoadSellerDropsSaga(
  sellerId: string,
  params?: { limit?: number; offset?: number; status?: 'upcoming' | 'live' | 'ended' | 'all' }
) {
  return DropsSagaBuilder.create('load_seller_drops', { sellerId, params })
    .addStep(
      createFetchStep('fetch_seller_drops', async () => {
        return await fetchSellerDrops(sellerId, params);
      })
    )
    .build();
}

/**
 * Create saga for loading collection
 */
export function createLoadCollectionSaga(params?: CollectionFilters) {
  return DropsSagaBuilder.create('load_collection', { params })
    .addStep(
      createFetchStep('fetch_collection', async () => {
        return await fetchMyCollection(params);
      })
    )
    .build();
}

/**
 * Create saga for loading collection with stats in parallel
 */
export function createLoadCollectionWithStatsSaga(params?: CollectionFilters) {
  return DropsSagaBuilder.create('load_collection', { params })
    .addStep(
      createParallelStep(
        'fetch_collection_data',
        [
          {
            name: 'collection',
            execute: async () => fetchMyCollection(params),
          },
          {
            name: 'stats',
            execute: async () => fetchCollectionStats(),
          },
        ],
        { maxAttempts: 3, backoffMs: 1000 }
      )
    )
    .build();
}

/**
 * Create saga for loading ownership token
 */
export function createLoadOwnershipTokenSaga(tokenId: string) {
  return DropsSagaBuilder.create('load_ownership_token', { tokenId })
    .addStep(
      createFetchStep('fetch_ownership_token', async () => {
        return await fetchOwnershipToken(tokenId);
      })
    )
    .build();
}

/**
 * Create saga for loading drop tokens
 */
export function createLoadDropTokensSaga(listingId: string, params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_drop_tokens', { listingId, params })
    .addStep(
      createFetchStep('fetch_drop_tokens', async () => {
        return await fetchDropTokens(listingId, params);
      })
    )
    .build();
}

/**
 * Create saga for loading transfer history
 */
export function createLoadTransferHistorySaga(tokenId: string) {
  return DropsSagaBuilder.create('load_transfer_history', { tokenId })
    .addStep(
      createFetchStep('fetch_transfer_history', async () => {
        return await fetchTransferHistory(tokenId);
      })
    )
    .build();
}

/**
 * Create saga for loading user transfer history
 */
export function createLoadUserTransferHistorySaga(params?: TransferHistoryFilters) {
  return DropsSagaBuilder.create('load_transfer_history', { params })
    .addStep(
      createFetchStep('fetch_user_transfer_history', async () => {
        return await fetchUserTransferHistory(params);
      })
    )
    .build();
}

/**
 * Create saga for loading token activity
 */
export function createLoadTokenActivitySaga(tokenId: string, params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_token_activity', { tokenId, params })
    .addStep(
      createFetchStep('fetch_token_activity', async () => {
        return await fetchTokenActivity(tokenId, params);
      })
    )
    .build();
}

/**
 * Create saga for loading recent activity
 */
export function createLoadRecentActivitySaga(params?: ActivityFilters) {
  return DropsSagaBuilder.create('load_recent_activity', { params })
    .addStep(
      createFetchStep('fetch_recent_activity', async () => {
        return await fetchRecentActivity(params);
      })
    )
    .build();
}

/**
 * Create saga for loading collection analytics
 */
export function createLoadAnalyticsSaga(listingId: string) {
  return DropsSagaBuilder.create('load_analytics', { listingId })
    .addStep(
      createFetchStep('fetch_analytics', async () => {
        return await fetchCollectionAnalytics(listingId);
      })
    )
    .build();
}

/**
 * Create saga for loading analytics with rarity rankings and floor price in parallel
 */
export function createLoadAnalyticsWithDataSaga(listingId: string) {
  return DropsSagaBuilder.create('load_analytics', { listingId })
    .addStep(
      createParallelStep(
        'fetch_analytics_data',
        [
          {
            name: 'analytics',
            execute: async () => fetchCollectionAnalytics(listingId),
          },
          {
            name: 'rarityRankings',
            execute: async () => fetchRarityRankings(listingId),
          },
          {
            name: 'floorPrice',
            execute: async () => fetchFloorPrice(listingId),
          },
        ],
        { maxAttempts: 3, backoffMs: 1000 }
      )
    )
    .build();
}

/**
 * Create saga for loading rarity rankings
 */
export function createLoadRarityRankingsSaga(listingId: string, params?: { limit?: number; offset?: number }) {
  return DropsSagaBuilder.create('load_rarity_rankings', { listingId, params })
    .addStep(
      createFetchStep('fetch_rarity_rankings', async () => {
        return await fetchRarityRankings(listingId, params);
      })
    )
    .build();
}

/**
 * Create saga for loading floor price
 */
export function createLoadFloorPriceSaga(listingId: string) {
  return DropsSagaBuilder.create('load_floor_price', { listingId })
    .addStep(
      createFetchStep('fetch_floor_price', async () => {
        return await fetchFloorPrice(listingId);
      })
    )
    .build();
}

/**
 * Create saga for loading token metadata
 */
export function createLoadMetadataSaga(
  tokenId: string,
  marketplace: 'opensea' | 'rarible' | 'foundation' | 'superrare' | 'knownorigin' | 'zora' = 'opensea'
) {
  return DropsSagaBuilder.create('load_metadata', { tokenId, marketplace })
    .addStep(
      createFetchStep('fetch_metadata', async () => {
        return await fetchDropTokenMetadata(tokenId, marketplace);
      })
    )
    .build();
}

/**
 * Create saga for creating a drop
 */
export function createCreateDropSaga(payload: CreateDropRequest) {
  return DropsSagaBuilder.create('create_drop', { payload })
    .addStep(
      createFetchStep('create_drop', async () => {
        return await createDrop(payload);
      })
    )
    .build();
}

/**
 * Create saga for searching users
 */
export function createSearchUsersSaga(query: string, limit?: number) {
  return DropsSagaBuilder.create('search_users', { query, limit })
    .addStep(
      createFetchStep('search_users', async () => {
        return await searchUsers(query, limit);
      })
    )
    .build();
}

/**
 * Create saga for looking up a user
 */
export function createLookupUserSaga(userId: string) {
  return DropsSagaBuilder.create('lookup_user', { userId })
    .addStep(
      createFetchStep('lookup_user', async () => {
        return await lookupUser(userId);
      })
    )
    .build();
}

/**
 * Create saga for listing a token for sale
 */
export function createListTokenForSaleSaga(tokenId: string, priceCredits: number) {
  return DropsSagaBuilder.create('list_token_for_sale', { tokenId, priceCredits })
    .addStep(
      createFetchStep('list_token_for_sale', async () => {
        return await listTokenForSale(tokenId, priceCredits);
      })
    )
    .build();
}

/**
 * Create saga for loading active secondary listings
 */
export function createLoadActiveListingsSaga(params?: {
  limit?: number;
  offset?: number;
  listingId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  return DropsSagaBuilder.create('load_active_listings', { params })
    .addStep(
      createFetchStep('fetch_active_listings', async () => {
        return await fetchActiveListings(params);
      })
    )
    .build();
}

/**
 * Create saga for purchasing a secondary listing
 */
export function createPurchaseSecondaryListingSaga(listingId: string) {
  return DropsSagaBuilder.create('purchase_secondary_listing', { listingId })
    .addStep(
      createFetchStep('purchase_secondary_listing', async () => {
        return await purchaseSecondaryListing(listingId);
      })
    )
    .build();
}

/**
 * Create saga for canceling a listing
 */
export function createCancelListingSaga(listingId: string) {
  return DropsSagaBuilder.create('cancel_listing', { listingId })
    .addStep(
      createFetchStep('cancel_listing', async () => {
        return await cancelListing(listingId);
      })
    )
    .build();
}

