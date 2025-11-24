/**
 * Marketplace Module - Centralized Marketplace System
 * 
 * Single entry point for all marketplace operations.
 * Provides centralized state management, saga pattern, and consistent error handling.
 * 
 * Industry Best Practices:
 * - Single source of truth
 * - Saga pattern for complex operations
 * - Centralized state management
 * - Consistent error handling
 * - DRY principles
 * - Reduced boilerplate
 */

// ============================================
// Store Exports
// ============================================

export {
  marketplaceStore,
  getMarketplaceStoreState,
  getMarketplaceStoreActions,
  getMarketplaceStore,
  subscribeToMarketplaceStore,
} from './store';

export type {
  MarketplaceStoreState,
  MarketplaceStoreActions,
  MarketplaceStore,
  MarketplaceStoreSubscriber,
} from './store';

// ============================================
// Actions Exports
// ============================================

export {
  loadListingsAction,
  loadInitialDataAction,
  createListingAction,
  purchaseListingAction,
  loadWalletAction,
  refreshListingsAction,
  refreshWalletAction,
  resetMarketplaceAction,
  executeMarketplaceActions,
} from './actions';

export type {
  MarketplaceActionResult,
  MarketplaceActionOptions,
} from './actions';

// ============================================
// Types Exports
// ============================================

export type {
  MarketplaceOperation,
  MarketplaceStatus,
  MarketplaceFilters,
  SearchMetadata,
  CreateListingRequest,
  PurchaseListingRequest,
  CardMarketplaceListing,
  CardMarketplaceWalletSummary,
  DesignSet,
  Tag,
} from './types';

// ============================================
// Errors Exports
// ============================================

export {
  MarketplaceError,
  MarketplaceErrorFactory,
  MarketplaceErrorCode,
} from './errors';

export type {
  MarketplaceErrorDetails,
} from './errors';

// ============================================
// Saga Exports
// ============================================

export {
  MarketplaceSaga,
  MarketplaceSagaBuilder,
  SagaStatus,
} from './saga';

export type {
  SagaStep,
  SagaContext,
  SagaExecutionResult,
} from './saga';

// ============================================
// Selectors Exports
// ============================================

export {
  selectListings,
  selectListingsCount,
  selectListingById,
  selectMyListings,
  selectPurchasedListings,
  selectListingsByTag,
  selectListingsByPriceRange,
  selectWalletBalance,
  selectMyListingsCount,
  selectPurchasesCount,
  selectActiveFiltersCount,
  selectHasActiveFilters,
  selectFilteredListings,
  selectIsLoading,
  selectIsLoadingListings,
  selectIsCreating,
  selectIsPurchasing,
  selectErrorMessage,
  selectCanPurchase,
  selectListingsBySeller,
  selectListingsByIds,
  selectDesignSetById,
  selectDesignSetsByIds,
} from './selectors';

// ============================================
// Saga Steps Exports
// ============================================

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

// ============================================
// Action Factory Exports
// ============================================

export {
  createMarketplaceActionFactory,
  createLoadAction,
  createCreateAction,
  createUpdateAction,
  createDeleteAction,
} from './actionFactory';

export type {
  ActionFactoryConfig,
} from './actionFactory';

