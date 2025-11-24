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

import { SagaStep, SagaContext } from './saga';
import { CartErrorFactory } from './errors';
import type { CartItem, AddToCartRequest } from './types';

// ============================================
// Step Builders
// ============================================

/**
 * Create a validation step with type safety
 */
export function createValidationStep<TInput = unknown>(
  name: string,
  validator: (input: TInput) => Promise<boolean> | boolean,
  errorMessage: string,
  context?: Record<string, unknown>
): SagaStep<TInput, boolean> {
  return {
    name,
    execute: async (input: TInput, sagaContext: SagaContext) => {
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
 * Create a fetch step with automatic retry and type safety
 */
export function createFetchStep<TInput = unknown, TResult = unknown>(
  name: string,
  fetcher: (input: TInput, context: SagaContext) => Promise<TResult>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep<TInput, TResult> {
  const retry = retryConfig 
    ? { maxAttempts: retryConfig.maxAttempts ?? 3, backoffMs: retryConfig.backoffMs ?? 1000 }
    : { maxAttempts: 3, backoffMs: 1000 };

  return {
    name,
    execute: async (input: TInput, context: SagaContext) => {
      return await fetcher(input, context);
    },
    retry,
  };
}

/**
 * Create a store update step with type safety
 */
export function createStoreUpdateStep<TInput = unknown>(
  name: string,
  updater: (input: TInput, context: SagaContext) => Promise<void> | void
): SagaStep<TInput, TInput> {
  return {
    name,
    execute: async (input: TInput, context: SagaContext) => {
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

