/**
 * Cart Service - Public API
 * 
 * Centralized exports for cart service.
 * Single entry point for all cart-related functionality.
 */

// ============================================
// Store Exports
// ============================================

export {
  cartStore,
  getCartStoreState,
  getCartStoreActions,
  getCartStore,
  subscribeToCartStore,
} from './store';

export type {
  CartStoreState,
  CartStoreActions,
  CartStore,
  CartStoreSubscriber,
} from './store';

// ============================================
// Types Exports
// ============================================

export type {
  CartItemType,
  CartItem,
  CardCartItem,
  AvatarCartItem,
  DropCartItem,
  DesignSetCartItem,
  CartOperation,
  CartStatus,
  AddToCartRequest,
  AddCardListingToCartRequest,
  AddAvatarListingToCartRequest,
  AddDropListingToCartRequest,
  AddDesignSetToCartRequest,
  UpdateCartItemRequest,
  CartSummary,
  CartState,
  CartCheckoutRequest,
  CartCheckoutResponse,
} from './types';

export {
  isCardCartItem,
  isAvatarCartItem,
  isDropCartItem,
  isDesignSetCartItem,
} from './types';

// ============================================
// Utils Exports
// ============================================

export {
  sanitizeString,
  sanitizeCartItemMetadata,
  validateAndSanitizeCartItem,
  getItemPrice,
  calculateItemTotal,
  validateDate,
  isValidDate,
  checkCartSizeLimits,
} from './utils';

// ============================================
// Actions Exports
// ============================================

export {
  addToCartAction,
  removeFromCartAction,
  updateCartItemAction,
  clearCartAction,
  loadCartAction,
  syncCartAction,
} from './actions';

export type {
  CartActionResult,
  CartActionOptions,
} from './actions';

// ============================================
// Selectors Exports
// ============================================

export {
  selectCartItems,
  selectCartItemCount,
  selectCartTotalQuantity,
  selectCartItemById,
  selectCartItemsByType,
  selectCartItemsByTypeGrouped,
  selectCartItemsByIds,
  selectCartTotalCredits,
  selectCartTotalCreditsByType,
  selectCartSummary,
  selectCartHasItems,
  selectCartIsEmpty,
  selectCartHasDesignSets,
  selectCartHasDigitalItems,
  selectCartIsLoading,
  selectCartIsAdding,
  selectCartIsRemoving,
  selectCartIsUpdating,
  selectCartIsSyncing,
  selectCartIsCheckingOut,
  selectCartErrorMessage,
  selectCartLastOperation,
  selectItemExistsInCart,
  selectItemInCart,
  selectCartItemsForCheckout,
  selectCartDesignSetItems,
} from './selectors';

// ============================================
// Errors Exports
// ============================================

export {
  CartError,
  CartErrorFactory,
  CartErrorCode,
} from './errors';

export type {
  CartErrorDetails,
} from './errors';

// ============================================
// Saga Exports
// ============================================

export {
  CartSaga,
  CartSagaBuilder,
  SagaStatus,
} from './saga';

export type {
  SagaStep,
  SagaContext,
  SagaExecutionResult,
} from './saga';

// ============================================
// Service Exports
// ============================================

export {
  fetchCart,
  syncCart,
  addCartItem,
  removeCartItem,
  updateCartItem,
  clearCartService as clearCart,
  getCartSyncState,
  syncPendingChanges,
} from './serviceLayer';

export type {
  ServiceConfig,
} from './serviceLayer';

// ============================================
// Saga Steps Exports
// ============================================

export {
  createValidationStep,
  createFetchStep,
  createStoreUpdateStep,
  createCartItemValidationStep,
} from './sagaSteps';

// ============================================
// Action Factory Exports
// ============================================

export {
  createCartAction,
  createAddToCartAction,
  createRemoveFromCartAction,
  createUpdateCartItemAction,
  createClearCartAction,
  createLoadCartAction,
  createSyncCartAction,
} from './actionFactory';

export type {
  ActionFactoryConfig,
} from './actionFactory';

// ============================================
// Checkout Exports
// ============================================

export {
  checkoutCartAction,
} from './checkoutAction';

export type {
  CheckoutActionOptions,
} from './checkoutAction';

export {
  executeCheckout,
  CheckoutStatus,
} from './checkoutOrchestrator';

export type {
  CheckoutState,
  CheckoutContext,
} from './checkoutOrchestrator';

