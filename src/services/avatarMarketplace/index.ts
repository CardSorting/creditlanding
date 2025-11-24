/**
 * Avatar Marketplace - Centralized Module
 * 
 * Single entry point for all avatar marketplace functionality.
 * Exports store, actions, types, and utilities.
 */

// Store
export {
  avatarMarketplaceStore,
  getAvatarMarketplaceStoreState,
  getAvatarMarketplaceStoreActions,
  getAvatarMarketplaceStore,
  subscribeToAvatarMarketplaceStore,
} from './store';
export type {
  AvatarMarketplaceStoreState,
  AvatarMarketplaceStoreActions,
  AvatarMarketplaceStore,
  AvatarMarketplaceStoreSubscriber,
} from './store';

// Types
export type {
  AvatarMarketplaceOperation,
  AvatarMarketplaceStatus,
  AvatarListing,
  AvatarListingsResponse,
  CreatorStats,
  MarketStats,
  MarketInsights,
  PriceHistory,
  TrendingAvatar,
  AvatarMarketplaceFilters,
  CreateListingRequest,
  PurchaseListingRequest,
  PurchaseListingResponse,
  AvatarMarketplaceState,
  AvatarRequest,
} from './types';

// Errors
export {
  AvatarMarketplaceError,
  AvatarMarketplaceErrorFactory,
  AvatarMarketplaceErrorCode,
} from './errors';
export type {
  AvatarMarketplaceErrorDetails,
} from './errors';

// Saga
export {
  AvatarMarketplaceSaga,
  AvatarMarketplaceSagaBuilder,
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
  executeAvatarMarketplaceAction,
  createAvatarMarketplaceAction,
} from './actionExecutor';
export type {
  ActionExecutorOptions,
  AvatarMarketplaceActionResult,
} from './actionExecutor';

// Action Factory
export {
  createAvatarMarketplaceActionFactory,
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
  loadListingsAction,
  loadListingsWithDataAction,
  createListingAction,
  purchaseListingAction,
  loadCreatorsAction,
  loadMarketDataAction,
  updateFiltersAction,
  resetStoreAction,
} from './actions';

// Service
export {
  createLoadListingsSaga,
  createLoadListingsWithDataSaga,
  createCreateListingSaga,
  createPurchaseListingSaga,
  createLoadCreatorsSaga,
  createLoadMarketDataSaga,
} from './service';

