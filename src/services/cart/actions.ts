/**
 * Cart Actions - Unified Action Creators
 * 
 * Centralized action creators for cart operations using factory pattern.
 * Provides a DRY, consistent interface for all cart operations.
 * 
 * Industry Best Practices:
 * - Factory pattern for action creation
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Saga pattern integration
 * - Optimistic updates support
 * - Reduced boilerplate
 */

import {
  createAddToCartAction,
  createRemoveFromCartAction,
  createUpdateCartItemAction,
  createClearCartAction,
  createLoadCartAction,
  createSyncCartAction,
} from './actionFactory';
import type {
  AddToCartRequest,
  UpdateCartItemRequest,
} from './types';

// ============================================
// Action Result Types
// ============================================

export interface CartActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: import('./errors').CartError;
}

export interface CartActionOptions {
  updateStore?: boolean;
  throwOnError?: boolean;
  syncToBackend?: boolean;
}

// ============================================
// Action Instances (Created via Factory)
// ============================================

// Create action instances using factory pattern
const addToCartActionInstance = createAddToCartAction();
const removeFromCartActionInstance = createRemoveFromCartAction();
const updateCartItemActionInstance = createUpdateCartItemAction();
const clearCartActionInstance = createClearCartAction();
const loadCartActionInstance = createLoadCartAction();
const syncCartActionInstance = createSyncCartAction();

// ============================================
// Exported Actions (Using Factory Pattern)
// ============================================

/**
 * Add item to cart
 * Uses factory pattern for consistent implementation
 */
export const addToCartAction = addToCartActionInstance;

/**
 * Remove item from cart
 * Uses factory pattern for consistent implementation
 */
export const removeFromCartAction = removeFromCartActionInstance;

/**
 * Update cart item (e.g., quantity)
 * Uses factory pattern for consistent implementation
 */
export const updateCartItemAction = updateCartItemActionInstance;

/**
 * Clear all items from cart
 * Uses factory pattern for consistent implementation
 */
export const clearCartAction = clearCartActionInstance;

/**
 * Load cart from localStorage/backend
 * Uses factory pattern for consistent implementation
 */
export const loadCartAction = loadCartActionInstance;

/**
 * Sync cart to backend
 * Uses factory pattern for consistent implementation
 */
export const syncCartAction = syncCartActionInstance;

