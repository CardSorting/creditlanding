/**
 * Checkout Action - Production-Ready Checkout Implementation
 * 
 * Centralized checkout action using saga pattern orchestrator.
 * Provides:
 * - Single source of truth for checkout logic
 * - Consistent error handling
 * - State management integration
 * - DRY principles
 * - Production-ready implementation
 * 
 * Industry Best Practices:
 * - Saga pattern orchestration
 * - Centralized state management
 * - Consistent error handling
 * - Type safety
 * - Clear separation of concerns
 */

import { executeCheckout } from './checkoutOrchestrator';
import { CartErrorFactory, CartError } from './errors';
import { getCartStoreActions } from './store';
import type { CartCheckoutRequest, CartCheckoutResponse } from './types';
import type { CartActionResult } from './actions';

// ============================================
// Action Options
// ============================================

export interface CheckoutActionOptions {
  throwOnError?: boolean;
  updateStore?: boolean;
}

// ============================================
// Checkout Action
// ============================================

/**
 * Execute checkout for cart items
 * 
 * This is the main entry point for checkout operations.
 * It orchestrates the entire checkout process using the saga pattern.
 */
export async function checkoutCartAction(
  request: CartCheckoutRequest,
  walletBalance: number,
  userId: string,
  options: CheckoutActionOptions = {}
): Promise<CartActionResult<CartCheckoutResponse>> {
  const defaultOptions: CheckoutActionOptions = {
    throwOnError: false,
    updateStore: true,
    ...options,
  };

  const actions = getCartStoreActions();

  try {
    // Validate request
    if (!request.items || request.items.length === 0) {
      throw CartErrorFactory.checkoutValidationFailed('Cart is empty', {
        operation: 'checkout_cart',
      });
    }

    if (!userId) {
      throw CartErrorFactory.checkoutValidationFailed('User ID is required', {
        operation: 'checkout_cart',
      });
    }

    // Update store status
    if (defaultOptions.updateStore) {
      actions.setStatus('checking_out');
      actions.setError(null);
    }

    // Execute checkout orchestrator
    const response = await executeCheckout(request, walletBalance, userId);

    // Update store on success
    if (defaultOptions.updateStore && response.success) {
      actions.setSuccess();
      actions.setLastOperation('checkout_cart');
    }

    return {
      success: response.success,
      data: response,
    };
  } catch (error) {
    const cartError = error instanceof CartError
      ? error
      : CartErrorFactory.checkoutFailed(
          error instanceof Error ? error.message : String(error),
          { operation: 'checkout_cart' }
        );

    // Update store on error
    if (defaultOptions.updateStore) {
      actions.setFailure(cartError, 'checkout_cart');
      actions.setError(cartError);
    }

    if (defaultOptions.throwOnError) {
      throw cartError;
    }

    return {
      success: false,
      error: cartError,
    };
  }
}

