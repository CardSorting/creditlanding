/**
 * Cart Selectors
 * 
 * Computed value selectors for cart state.
 * Provides efficient, memoized access to derived state.
 * 
 * Industry Best Practices:
 * - Pure functions
 * - Memoization support
 * - Type-safe selectors
 * - Clear selector names
 */

import type { CartStoreState, CartItem, CartItemType, CartSummary } from './types';

// ============================================
// Item Selectors
// ============================================

/**
 * Select all cart items
 */
export const selectCartItems = (state: CartStoreState): CartItem[] => {
  return state.items;
};

/**
 * Select cart item count (total number of items)
 */
export const selectCartItemCount = (state: CartStoreState): number => {
  return state.items.length;
};

/**
 * Select cart total quantity (sum of all item quantities)
 */
export const selectCartTotalQuantity = (state: CartStoreState): number => {
  return state.items.reduce((total, item) => total + item.quantity, 0);
};

/**
 * Select cart item by ID (optimized with normalized lookup)
 */
export const selectCartItemById = (
  state: CartStoreState,
  itemId: string
): CartItem | undefined => {
  return state.itemsById[itemId];
};

/**
 * Select cart items by type
 */
export const selectCartItemsByType = (
  state: CartStoreState,
  type: CartItemType
): CartItem[] => {
  return state.items.filter(item => item.type === type);
};

/**
 * Select cart items grouped by type
 */
export const selectCartItemsByTypeGrouped = (
  state: CartStoreState
): Record<CartItemType, CartItem[]> => {
  const grouped: Record<CartItemType, CartItem[]> = {
    card_listing: [],
    avatar_listing: [],
    drop_listing: [],
    design_set: [],
  };
  
  state.items.forEach(item => {
    grouped[item.type].push(item);
  });
  
  return grouped;
};

/**
 * Select multiple cart items by IDs (optimized batch lookup)
 */
export const selectCartItemsByIds = (
  state: CartStoreState,
  itemIds: string[]
): CartItem[] => {
  return itemIds
    .map(id => state.itemsById[id])
    .filter((item): item is CartItem => item !== undefined);
};

// ============================================
// Price Selectors
// ============================================

/**
 * Select cart total price in credits (for digital items only)
 * Design sets don't have a price in credits
 */
export const selectCartTotalCredits = (state: CartStoreState): number => {
  return state.items.reduce((total, item) => {
    if (item.type === 'design_set') {
      // Design sets don't have price in credits
      return total;
    }
    
    // Calculate price based on item type
    let price = 0;
    if (item.type === 'card_listing') {
      price = item.metadata.priceCredits;
    } else if (item.type === 'avatar_listing') {
      price = item.metadata.priceCredits;
    } else if (item.type === 'drop_listing') {
      price = item.metadata.priceCredits;
    }
    
    return total + (price * item.quantity);
  }, 0);
};

/**
 * Select cart total price for a specific item type
 */
export const selectCartTotalCreditsByType = (
  state: CartStoreState,
  type: CartItemType
): number => {
  return state.items
    .filter(item => item.type === type)
    .reduce((total, item) => {
      if (item.type === 'design_set') {
        return total;
      }
      
      let price = 0;
      if (item.type === 'card_listing') {
        price = item.metadata.priceCredits;
      } else if (item.type === 'avatar_listing') {
        price = item.metadata.priceCredits;
      } else if (item.type === 'drop_listing') {
        price = item.metadata.priceCredits;
      }
      
      return total + (price * item.quantity);
    }, 0);
};

// ============================================
// Summary Selectors
// ============================================

/**
 * Select cart summary
 */
export const selectCartSummary = (state: CartStoreState): CartSummary => {
  const itemsByType: Record<CartItemType, number> = {
    card_listing: 0,
    avatar_listing: 0,
    drop_listing: 0,
    design_set: 0,
  };
  
  let totalQuantity = 0;
  let hasDesignSets = false;
  
  state.items.forEach(item => {
    itemsByType[item.type] += item.quantity;
    totalQuantity += item.quantity;
    if (item.type === 'design_set') {
      hasDesignSets = true;
    }
  });
  
  return {
    totalItems: state.items.length,
    totalQuantity,
    totalCredits: selectCartTotalCredits(state),
    itemsByType,
    hasDesignSets,
  };
};

/**
 * Select if cart has items
 */
export const selectCartHasItems = (state: CartStoreState): boolean => {
  return state.items.length > 0;
};

/**
 * Select if cart is empty
 */
export const selectCartIsEmpty = (state: CartStoreState): boolean => {
  return state.items.length === 0;
};

/**
 * Select if cart has design sets (requires shipping)
 */
export const selectCartHasDesignSets = (state: CartStoreState): boolean => {
  return state.items.some(item => item.type === 'design_set');
};

/**
 * Select if cart has digital items (cards, avatars, drops)
 */
export const selectCartHasDigitalItems = (state: CartStoreState): boolean => {
  return state.items.some(
    item => item.type === 'card_listing' || 
            item.type === 'avatar_listing' || 
            item.type === 'drop_listing'
  );
};

// ============================================
// Status Selectors
// ============================================

/**
 * Select if cart is loading
 */
export const selectCartIsLoading = (state: CartStoreState): boolean => {
  return state.status === 'loading';
};

/**
 * Select if cart is adding item
 */
export const selectCartIsAdding = (state: CartStoreState): boolean => {
  return state.status === 'adding';
};

/**
 * Select if cart is removing item
 */
export const selectCartIsRemoving = (state: CartStoreState): boolean => {
  return state.status === 'removing';
};

/**
 * Select if cart is updating item
 */
export const selectCartIsUpdating = (state: CartStoreState): boolean => {
  return state.status === 'updating';
};

/**
 * Select if cart is syncing
 */
export const selectCartIsSyncing = (state: CartStoreState): boolean => {
  return state.syncing || state.status === 'syncing';
};

/**
 * Select if cart is checking out
 */
export const selectCartIsCheckingOut = (state: CartStoreState): boolean => {
  return state.status === 'checking_out';
};

/**
 * Select error message
 */
export const selectCartErrorMessage = (state: CartStoreState): string | null => {
  return state.error ? state.error.message : null;
};

/**
 * Select last operation
 */
export const selectCartLastOperation = (state: CartStoreState): string | null => {
  return state.lastOperation;
};

// ============================================
// Utility Selectors
// ============================================

/**
 * Select if item exists in cart (by type and itemId)
 */
export const selectItemExistsInCart = (
  state: CartStoreState,
  type: CartItemType,
  itemId: string
): boolean => {
  return state.items.some(
    item => item.type === type && item.itemId === itemId
  );
};

/**
 * Select item in cart (by type and itemId)
 */
export const selectItemInCart = (
  state: CartStoreState,
  type: CartItemType,
  itemId: string
): CartItem | undefined => {
  return state.items.find(
    item => item.type === type && item.itemId === itemId
  );
};

/**
 * Select cart items that can be checked out together
 * Digital items can be checked out together, design sets need separate checkout
 */
export const selectCartItemsForCheckout = (
  state: CartStoreState,
  includeDesignSets: boolean = false
): CartItem[] => {
  if (includeDesignSets) {
    return state.items;
  }
  return state.items.filter(
    item => item.type !== 'design_set'
  );
};

/**
 * Select design set items for separate checkout
 */
export const selectCartDesignSetItems = (state: CartStoreState): CartItem[] => {
  return state.items.filter(item => item.type === 'design_set');
};

