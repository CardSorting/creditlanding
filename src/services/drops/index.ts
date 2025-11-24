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

