'use client';

/**
 * Cart Context
 * 
 * React context provider for cart state across the application.
 * Provides centralized cart state management with reactive updates.
 */

import { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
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
  getCartSyncState,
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
  selectCartItemById,
  type CartItem,
  type AddToCartRequest,
  type UpdateCartItemRequest,
  type CartActionOptions,
} from '../services/cart';

// ============================================
// Context Type
// ============================================

interface CartContextValue {
  // State
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  totalCredits: number;
  summary: ReturnType<typeof selectCartSummary>;
  hasItems: boolean;
  isEmpty: boolean;
  isLoading: boolean;
  isAdding: boolean;
  isRemoving: boolean;
  isUpdating: boolean;
  isSyncing: boolean;
  isCheckingOut: boolean;
  error: string | null;
  status: string;
  
  // Actions
  addToCart: (request: AddToCartRequest, options?: CartActionOptions) => Promise<any>;
  removeFromCart: (itemId: string, options?: CartActionOptions) => Promise<any>;
  updateItem: (request: UpdateCartItemRequest, options?: CartActionOptions) => Promise<any>;
  clearCart: (options?: CartActionOptions) => Promise<any>;
  syncCart: (options?: CartActionOptions) => Promise<any>;
  
  // Utilities
  getItemById: (itemId: string) => CartItem | undefined;
  refreshCart: () => Promise<void>;
}

// ============================================
// Context Creation
// ============================================

const CartContext = createContext<CartContextValue | undefined>(undefined);

// ============================================
// Context Provider
// ============================================

interface CartProviderProps {
  children: ReactNode;
  autoLoad?: boolean;
  autoSync?: boolean;
}

export function CartProvider({ children, autoLoad = true, autoSync = false }: CartProviderProps) {
  const [state, setState] = useState(getCartStoreState());
  const actions = getCartStoreActions();

  // Subscribe to store changes
  useEffect(() => {
    const unsubscribe = subscribeToCartStore((newState) => {
      setState(newState);
    });

    // Load cart on mount if autoLoad is enabled
    if (autoLoad) {
      loadCartAction(undefined, { updateStore: false }).catch(console.error);
    }

    return unsubscribe;
  }, [autoLoad]);

  // Improved debounced sync with sync state checking
  const debouncedSync = useMemo(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    
    const sync = async () => {
      const syncState = getCartSyncState();
      if (syncState.pendingSync && state.items.length > 0) {
        try {
          await syncCartAction(undefined, { throwOnError: false });
        } catch (error) {
          console.warn('Auto-sync failed:', error);
        }
      }
    };
    
    const debounced = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(sync, 2000); // Increased debounce to 2 seconds
    };
    
    debounced.cancel = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };
    
    return debounced;
  }, [state.items]);

  // Auto-sync to backend if enabled
  useEffect(() => {
    if (autoSync && state.items.length > 0) {
      debouncedSync();
      return () => {
        debouncedSync.cancel();
      };
    }
  }, [autoSync, state.items, debouncedSync]);

  // Actions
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
    return await clearCartAction(undefined, options);
  }, []);

  const syncCart = useCallback(async (
    options?: CartActionOptions
  ) => {
    return await syncCartAction(undefined, options);
  }, []);

  // Utilities
  const getItemById = useCallback((itemId: string): CartItem | undefined => {
    return selectCartItemById(state, itemId);
  }, [state]);

  const refreshCart = useCallback(async () => {
    await loadCartAction(undefined, { updateStore: true });
  }, []);

  const value: CartContextValue = {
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
    
    // Utilities
    getItemById,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// ============================================
// Hook to Use Cart Context
// ============================================

/**
 * Hook to access cart context
 * Must be used within CartProvider
 */
export function useCartContext(): CartContextValue {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
}

