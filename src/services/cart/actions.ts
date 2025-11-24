/**
 * Cart Actions - Unified Action Creators
 * 
 * Centralized action creators for cart operations.
 * Provides a DRY, consistent interface for all cart operations.
 * 
 * Industry Best Practices:
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Saga pattern integration
 * - Optimistic updates support
 */

import { v4 as uuidv4 } from 'uuid';
import { cartStore, getCartStoreActions } from './store';
import { CartSagaBuilder } from './saga';
import { createValidationStep, createStoreUpdateStep, createCartItemValidationStep } from './sagaSteps';
import { CartErrorFactory, CartError } from './errors';
import { addCartItem as addCartItemService, removeCartItem as removeCartItemService, syncCart as syncCartService } from './service';
import type {
  CartItem,
  AddToCartRequest,
  UpdateCartItemRequest,
  CartCheckoutRequest,
  CartOperation,
} from './types';

// ============================================
// Action Result Types
// ============================================

export interface CartActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: CartError;
}

export interface CartActionOptions {
  updateStore?: boolean;
  throwOnError?: boolean;
  syncToBackend?: boolean;
}

// ============================================
// Helper: Create Cart Item from Request
// ============================================

function createCartItemFromRequest(request: AddToCartRequest): CartItem {
  const now = new Date();
  const id = uuidv4();
  
  if (request.type === 'card_listing') {
    return {
      id,
      type: 'card_listing',
      itemId: request.listingId,
      quantity: request.quantity || 1,
      addedAt: now,
      updatedAt: now,
      metadata: request.metadata,
    };
  } else if (request.type === 'avatar_listing') {
    return {
      id,
      type: 'avatar_listing',
      itemId: request.listingId,
      quantity: request.quantity || 1,
      addedAt: now,
      updatedAt: now,
      metadata: request.metadata,
    };
  } else if (request.type === 'drop_listing') {
    return {
      id,
      type: 'drop_listing',
      itemId: request.listingId,
      quantity: request.quantity || 1,
      addedAt: now,
      updatedAt: now,
      metadata: request.metadata,
    };
  } else {
    // design_set
    return {
      id,
      type: 'design_set',
      itemId: request.designSetId,
      quantity: request.quantity || 1,
      addedAt: now,
      updatedAt: now,
      metadata: {
        name: request.metadata.name,
        variantType: request.variantType,
        imageUrl: request.metadata.imageUrl,
      },
    };
  }
}

// ============================================
// Add to Cart Action
// ============================================

/**
 * Add item to cart
 */
export async function addToCartAction(
  request: AddToCartRequest,
  options: CartActionOptions = {}
): Promise<CartActionResult<CartItem>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: true,
    throwOnError: false,
    syncToBackend: false,
    ...options,
  };

  try {
    actions.setLoading('add_item');
    actions.setError(null);

    // Validate request
    if (!request.type || !request.metadata) {
      throw CartErrorFactory.invalidItem('Invalid add to cart request', { request });
    }

    // Create cart item from request
    const cartItem = createCartItemFromRequest(request);

    // Validate cart item
    const validationStep = createCartItemValidationStep('validate_item', cartItem);
    const validationSaga = CartSagaBuilder.create('add_item', { item: cartItem })
      .addStep(validationStep)
      .build();
    
    const validationResult = await validationSaga.execute();
    if (validationResult.status !== 'completed') {
      throw validationResult.error || CartErrorFactory.invalidItem('Validation failed', { request });
    }

    // Update store
    if (defaultOptions.updateStore) {
      actions.addItem(cartItem);
    }

    // Sync to backend if enabled
    if (defaultOptions.syncToBackend) {
      try {
        await addCartItemService(cartItem);
      } catch (error) {
        console.warn('Failed to sync cart item to backend:', error);
        // Don't fail the action if backend sync fails
      }
    }

    actions.setSuccess();
    actions.setLastOperation('add_item');

    return {
      success: true,
      data: cartItem,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.unknownError(error, { operation: 'add_item' });

    actions.setFailure(cartError, 'add_item');
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

// ============================================
// Remove from Cart Action
// ============================================

/**
 * Remove item from cart
 */
export async function removeFromCartAction(
  itemId: string,
  options: CartActionOptions = {}
): Promise<CartActionResult<void>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: true,
    throwOnError: false,
    syncToBackend: false,
    ...options,
  };

  try {
    actions.setLoading('remove_item');
    actions.setError(null);

    // Check if item exists
    const state = cartStore.getState();
    const item = state.itemsById[itemId];
    if (!item) {
      throw CartErrorFactory.itemNotFound(itemId);
    }

    // Update store
    if (defaultOptions.updateStore) {
      actions.removeItem(itemId);
    }

    // Sync to backend if enabled
    if (defaultOptions.syncToBackend) {
      try {
        await removeCartItemService(itemId);
      } catch (error) {
        console.warn('Failed to sync cart removal to backend:', error);
        // Don't fail the action if backend sync fails
      }
    }

    actions.setSuccess();
    actions.setLastOperation('remove_item');

    return {
      success: true,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.unknownError(error, { operation: 'remove_item' });

    actions.setFailure(cartError, 'remove_item');
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

// ============================================
// Update Cart Item Action
// ============================================

/**
 * Update cart item (e.g., quantity)
 */
export async function updateCartItemAction(
  request: UpdateCartItemRequest,
  options: CartActionOptions = {}
): Promise<CartActionResult<CartItem>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: true,
    throwOnError: false,
    syncToBackend: false,
    ...options,
  };

  try {
    actions.setLoading('update_item');
    actions.setError(null);

    // Check if item exists
    const state = cartStore.getState();
    const item = state.itemsById[request.itemId];
    if (!item) {
      throw CartErrorFactory.itemNotFound(request.itemId);
    }

    // Validate quantity if provided
    if (request.quantity !== undefined) {
      if (request.quantity < 1) {
        throw CartErrorFactory.invalidQuantity(request.quantity, { itemId: request.itemId });
      }
    }

    // Update store
    if (defaultOptions.updateStore) {
      actions.updateItem(request.itemId, {
        quantity: request.quantity,
        metadata: request.metadata,
      });
    }

    // Sync to backend if enabled
    if (defaultOptions.syncToBackend) {
      try {
        await syncCartService(cartStore.getState().items);
      } catch (error) {
        console.warn('Failed to sync cart update to backend:', error);
        // Don't fail the action if backend sync fails
      }
    }

    actions.setSuccess();
    actions.setLastOperation('update_item');

    const updatedItem = cartStore.getState().itemsById[request.itemId];
    return {
      success: true,
      data: updatedItem,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.unknownError(error, { operation: 'update_item' });

    actions.setFailure(cartError, 'update_item');
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

// ============================================
// Clear Cart Action
// ============================================

/**
 * Clear all items from cart
 */
export async function clearCartAction(
  options: CartActionOptions = {}
): Promise<CartActionResult<void>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: true,
    throwOnError: false,
    syncToBackend: false,
    ...options,
  };

  try {
    actions.setLoading('clear_cart');
    actions.setError(null);

    // Update store
    if (defaultOptions.updateStore) {
      actions.clearCart();
    }

    // Sync to backend if enabled
    if (defaultOptions.syncToBackend) {
      try {
        await syncCartService([]);
      } catch (error) {
        console.warn('Failed to sync cart clear to backend:', error);
        // Don't fail the action if backend sync fails
      }
    }

    actions.setSuccess();
    actions.setLastOperation('clear_cart');

    return {
      success: true,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.unknownError(error, { operation: 'clear_cart' });

    actions.setFailure(cartError, 'clear_cart');
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

// ============================================
// Load Cart Action
// ============================================

/**
 * Load cart from localStorage/backend
 */
export async function loadCartAction(
  options: CartActionOptions = {}
): Promise<CartActionResult<CartItem[]>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: true,
    throwOnError: false,
    syncToBackend: false,
    ...options,
  };

  try {
    actions.setLoading('load_cart');
    actions.setError(null);

    // Cart is automatically loaded from localStorage on store initialization
    // If backend sync is enabled, fetch from backend
    let items: CartItem[] = [];
    
    if (defaultOptions.syncToBackend) {
      try {
        items = await syncCartService(cartStore.getState().items);
      } catch (error) {
        console.warn('Failed to load cart from backend, using localStorage:', error);
        // Fall back to localStorage
        items = cartStore.getState().items;
      }
    } else {
      items = cartStore.getState().items;
    }

    // Update store if needed
    if (defaultOptions.updateStore && items.length > 0) {
      actions.setItems(items);
    }

    actions.setSuccess();
    actions.setLastOperation('load_cart');

    return {
      success: true,
      data: items,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.unknownError(error, { operation: 'load_cart' });

    actions.setFailure(cartError, 'load_cart');
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

// ============================================
// Sync Cart Action
// ============================================

/**
 * Sync cart to backend
 */
export async function syncCartAction(
  options: CartActionOptions = {}
): Promise<CartActionResult<void>> {
  const actions = getCartStoreActions();
  const defaultOptions: CartActionOptions = {
    updateStore: false,
    throwOnError: false,
    syncToBackend: true,
    ...options,
  };

  try {
    actions.setSyncing(true);
    actions.setError(null);

    const items = cartStore.getState().items;
    
    // Sync to backend
    await syncCartService(items);
    
    actions.setSyncedAt(new Date());
    actions.setSyncing(false);

    return {
      success: true,
    };
  } catch (error) {
    const cartError = error instanceof CartError 
      ? error 
      : CartErrorFactory.cartSyncFailed(String(error), { operation: 'sync_cart' });

    actions.setSyncing(false);
    actions.setError(cartError);

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

