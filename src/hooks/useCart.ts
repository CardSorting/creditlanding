/**
 * Cart Hooks
 * 
 * React hooks for cart operations.
 * Provides convenient access to cart state and actions.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  cartStore,
  subscribeToCartStore,
  getCartStoreState,
  getCartStoreActions,
  addToCartAction,
  removeFromCartAction,
  updateCartItemAction,
  clearCartAction,
  loadCartAction,
  syncCartAction,
  selectCartItems,
  selectCartItemCount,
  selectCartTotalQuantity,
  selectCartTotalCredits,
  selectCartSummary,
  selectCartHasItems,
  selectCartIsEmpty,
  selectCartIsLoading,
  selectCartIsAdding,
  selectCartIsRemoving,
  selectCartIsUpdating,
  selectCartIsSyncing,
  selectCartIsCheckingOut,
  selectCartErrorMessage,
  type CartItem,
  type AddToCartRequest,
  type UpdateCartItemRequest,
  type CartActionOptions,
} from '../services/cart';

// ============================================
// Main Cart Hook
// ============================================

/**
 * Main cart hook - provides full cart state and actions
 */
export function useCart() {
  const [state, setState] = useState(getCartStoreState());
  const actions = getCartStoreActions();

  useEffect(() => {
    const unsubscribe = subscribeToCartStore((newState) => {
      setState(newState);
    });

    // Load cart on mount
    loadCartAction({ updateStore: false }).catch(console.error);

    return unsubscribe;
  }, []);

  const addToCart = useCallback(async (
    request: AddToCartRequest,
    options?: CartActionOptions
  ) => {
    return await addToCartAction(request, options);
  }, []);

  const removeFromCart = useCallback(async (
    itemId: string,
    options?: CartActionOptions
  ) => {
    return await removeFromCartAction(itemId, options);
  }, []);

  const updateItem = useCallback(async (
    request: UpdateCartItemRequest,
    options?: CartActionOptions
  ) => {
    return await updateCartItemAction(request, options);
  }, []);

  const clearCart = useCallback(async (
    options?: CartActionOptions
  ) => {
    return await clearCartAction(options);
  }, []);

  const syncCart = useCallback(async (
    options?: CartActionOptions
  ) => {
    return await syncCartAction(options);
  }, []);

  return {
    // State
    items: selectCartItems(state),
    itemCount: selectCartItemCount(state),
    totalQuantity: selectCartTotalQuantity(state),
    totalCredits: selectCartTotalCredits(state),
    summary: selectCartSummary(state),
    hasItems: selectCartHasItems(state),
    isEmpty: selectCartIsEmpty(state),
    isLoading: selectCartIsLoading(state),
    isAdding: selectCartIsAdding(state),
    isRemoving: selectCartIsRemoving(state),
    isUpdating: selectCartIsUpdating(state),
    isSyncing: selectCartIsSyncing(state),
    isCheckingOut: selectCartIsCheckingOut(state),
    error: selectCartErrorMessage(state),
    status: state.status,
    
    // Actions
    addToCart,
    removeFromCart,
    updateItem,
    clearCart,
    syncCart,
    
    // Direct store access (if needed)
    state,
    actions,
  };
}

// ============================================
// Specific Hooks
// ============================================

/**
 * Hook to get cart items
 */
export function useCartItems(): CartItem[] {
  const { items } = useCart();
  return items;
}

/**
 * Hook to get cart item count
 */
export function useCartCount(): number {
  const { itemCount } = useCart();
  return itemCount;
}

/**
 * Hook to get cart total quantity
 */
export function useCartTotalQuantity(): number {
  const { totalQuantity } = useCart();
  return totalQuantity;
}

/**
 * Hook to get cart total credits
 */
export function useCartTotalCredits(): number {
  const { totalCredits } = useCart();
  return totalCredits;
}

/**
 * Hook to get cart summary
 */
export function useCartSummary() {
  const { summary } = useCart();
  return summary;
}

/**
 * Hook to check if cart has items
 */
export function useCartHasItems(): boolean {
  const { hasItems } = useCart();
  return hasItems;
}

/**
 * Hook to check if cart is empty
 */
export function useCartIsEmpty(): boolean {
  const { isEmpty } = useCart();
  return isEmpty;
}

/**
 * Hook to add item to cart
 */
export function useAddToCart() {
  const { addToCart, isAdding, error } = useCart();
  
  return {
    addToCart,
    isAdding,
    error,
  };
}

/**
 * Hook to remove item from cart
 */
export function useRemoveFromCart() {
  const { removeFromCart, isRemoving, error } = useCart();
  
  return {
    removeFromCart,
    isRemoving,
    error,
  };
}

/**
 * Hook to update cart item
 */
export function useUpdateCartItem() {
  const { updateItem, isUpdating, error } = useCart();
  
  return {
    updateItem,
    isUpdating,
    error,
  };
}

/**
 * Hook to clear cart
 */
export function useClearCart() {
  const { clearCart } = useCart();
  
  return {
    clearCart,
  };
}

