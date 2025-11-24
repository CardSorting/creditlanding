/**
 * Drops Service - Centralized Module
 * 
 * Single entry point for all drops functionality.
 * Exports store, actions, types, and utilities.
 */

// Store
export {
  dropsStore,
  getDropsStoreState,
  getDropsStoreActions,
  getDropsStore,
  subscribeToDropsStore,
} from './store';
export type {
  DropsStoreState,
  DropsStoreActions,
  DropsStore,
  DropsStoreSubscriber,
} from './store';

// Types
export type {
  DropsOperation,
  DropsStatus,
  DropListing,
  DropInfo,
  DropsResponse,
  DropOwnershipToken,
  CollectionResponse,
  CollectionStats,
  TransferRecord,
  TransferType,
  TransferHistoryResponse,
  ActivityRecord,
  ActivityType,
  ActivityResponse,
  UserLookupResult,
  SecondaryListing,
  SecondaryListingsResponse,
  RarityScore,
  RarityRankingsResponse,
  CollectionAnalytics,
  DropERC721Metadata,
  DropMarketplaceFormat,
  CreateDropRequest,
  PurchaseDropRequest,
  ListTokenForSaleRequest,
  PurchaseSecondaryListingRequest,
  TransferTokenRequest,
  DropsFilters,
  CollectionFilters,
  TransferHistoryFilters,
  ActivityFilters,
  DropsState,
} from './types';

// Errors
export {
  DropsError,
  DropsErrorFactory,
  DropsErrorCode,
} from './errors';
export type {
  DropsErrorDetails,
} from './errors';

// Saga
export {
  DropsSaga,
  DropsSagaBuilder,
  SagaStatus,
} from './saga';
export type {
  SagaStep,
  SagaContext,
  SagaExecutionResult,
} from './saga';

// Saga Steps
export {
  createValidationStep,
  createFetchStep,
  createCacheCheckStep,
  createCacheSetStep,
  createTransformStep,
  createCombineStep,
  createParallelStep,
  createConditionalStep,
  createCompensationStep,
  validateRequired,
  validateStringLength,
  validateNumberRange,
  validateArrayLength,
} from './sagaSteps';

// Action Executor
export {
  executeDropsAction,
  createDropsAction,
} from './actionExecutor';
export type {
  ActionExecutorOptions,
  DropsActionResult,
} from './actionExecutor';

// Action Factory
export {
  createDropsActionFactory,
  createLoadAction,
  createCreateAction,
  createUpdateAction,
  createDeleteAction,
} from './actionFactory';
export type {
  ActionFactoryConfig,
} from './actionFactory';

// Actions
export {
  loadUpcomingDropsAction,
  loadLiveDropsAction,
  loadAllDropsAction,
  loadSellerDropsAction,
  loadCollectionAction,
  loadCollectionWithStatsAction,
  loadOwnershipTokenAction,
  loadDropTokensAction,
  loadTransferHistoryAction,
  loadUserTransferHistoryAction,
  loadTokenActivityAction,
  loadRecentActivityAction,
  loadAnalyticsAction,
  loadAnalyticsWithDataAction,
  loadRarityRankingsAction,
  loadFloorPriceAction,
  loadMetadataAction,
  createDropAction,
  searchUsersAction,
  lookupUserAction,
  listTokenForSaleAction,
  loadActiveListingsAction,
  purchaseSecondaryListingAction,
  cancelListingAction,
  updateFiltersAction,
  resetStoreAction,
} from './actions';

// Service
export {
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

// Configuration
export {
  getDropsConfig,
  initializeDropsConfig,
  resetDropsConfig,
  DEFAULT_DROPS_CONFIG,
  DEFAULT_RETRY_CONFIG,
  DEFAULT_TIMEOUT_CONFIG,
  DEFAULT_CACHE_CONFIG,
} from './config';
export type {
  DropsServiceConfig,
  RetryConfig,
  TimeoutConfig,
  CacheConfig,
  OperationConfig,
  DropsOperationConfig,
} from './config';

// Query Builder
export {
  createQueryBuilder,
  buildDropsQuery,
  buildCollectionQuery,
  buildTransferHistoryQuery,
  buildActivityQuery,
  buildSecondaryListingsQuery,
  buildUserSearchQuery,
  buildMetadataQuery,
} from './queryBuilder';
export type {
  PaginationParams,
  DropsQueryParams,
  CollectionQueryParams,
  TransferHistoryQueryParams,
  ActivityQueryParams,
  SecondaryListingsQueryParams,
} from './queryBuilder';

// Selectors
export {
  selectDrops,
  selectDropsById,
  selectDropById,
  selectUpcomingDrops,
  selectLiveDrops,
  selectSellerDrops,
  selectCollection,
  selectCollectionById,
  selectTokenById,
  selectCollectionStats,
  selectSecondaryListings,
  selectSecondaryListingById,
  selectFilters,
  selectStatus,
  selectError,
  selectLoading,
  selectLoadingDrops,
  selectLoadingCollection,
  selectLoadingAnalytics,
  selectCreating,
  selectPurchasing,
  selectTransferring,
  selectPurchaseTarget,
  selectAllDrops,
  selectDropsCount,
  selectUpcomingDropsCount,
  selectLiveDropsCount,
  selectCollectionCount,
  selectSecondaryListingsCount,
  selectDropsByStatus,
  selectDropsBySeller,
  selectCollectionByListingId,
  selectActiveSecondaryListings,
  selectSecondaryListingsByTokenId,
  selectAnalytics,
  selectRarityRankings,
  selectFloorPrice,
  selectMetadata,
  selectTransferHistory,
  selectActivity,
  selectIsPurchasingDrop,
  selectHasData,
  selectIsError,
  selectIsLoading,
  selectFilteredDrops,
  selectLastUpdated,
  selectLastOperation,
} from './selectors';

