/**
 * Cart Saga Steps - Reusable Step Builders
 * 
 * Industry-standard reusable saga step builders to reduce boilerplate
 * and improve consistency across all cart operations.
 * 
 * Industry Best Practices:
 * - DRY principles (reusable step builders)
 * - Consistent patterns
 * - Type safety
 * - Clear separation of concerns
 * - Easy to test and maintain
 */

import { SagaStep } from './saga';
import { CartErrorFactory } from './errors';
import type { CartItem, AddToCartRequest } from './types';

// ============================================
// Step Builders
// ============================================

/**
 * Create a validation step
 */
export function createValidationStep(
  name: string,
  validator: (input: any) => Promise<boolean> | boolean,
  errorMessage: string,
  context?: Record<string, unknown>
): SagaStep {
  return {
    name,
    execute: async (input: any) => {
      const isValid = await validator(input);
      if (!isValid) {
        throw CartErrorFactory.unknownError(
          new Error(errorMessage),
          { step: name, ...context }
        );
      }
      return true;
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for validation
  };
}

/**
 * Create a fetch step with automatic retry
 */
export function createFetchStep<TResult = any>(
  name: string,
  fetcher: (input: any, context: any) => Promise<TResult>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep {
  const retry = retryConfig 
    ? { maxAttempts: retryConfig.maxAttempts ?? 3, backoffMs: retryConfig.backoffMs ?? 1000 }
    : { maxAttempts: 3, backoffMs: 1000 };

  return {
    name,
    execute: async (input: any, context: any) => {
      return await fetcher(input, context);
    },
    retry,
  };
}

/**
 * Create a store update step
 */
export function createStoreUpdateStep(
  name: string,
  updater: (input: any, context: any) => Promise<void> | void
): SagaStep {
  return {
    name,
    execute: async (input: any, context: any) => {
      await updater(input, context);
      return input;
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for store updates
  };
}

/**
 * Create a validation step for cart items
 */
export function createCartItemValidationStep(
  name: string,
  item: AddToCartRequest | CartItem
): SagaStep {
  return {
    name,
    validate: async () => {
      // Validate item type
      if (!item.type || !['card_listing', 'avatar_listing', 'drop_listing', 'design_set'].includes(item.type)) {
        throw CartErrorFactory.invalidItem('Invalid item type', { item });
      }
      
      // Validate quantity
      const quantity = 'quantity' in item ? item.quantity : 1;
      if (!quantity || quantity < 1) {
        throw CartErrorFactory.invalidQuantity(quantity, { item });
      }
      
      // Validate itemId
      const itemId = 'itemId' in item ? item.itemId : ('listingId' in item ? item.listingId : ('designSetId' in item ? item.designSetId : null));
      if (!itemId) {
        throw CartErrorFactory.invalidItem('Missing item ID', { item });
      }
      
      return true;
    },
    execute: async () => {
      return true;
    },
    retry: { maxAttempts: 1, backoffMs: 0 },
  };
}

