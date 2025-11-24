/**
 * Cart Action Factory - Unified Action Creator
 * 
 * Reduces boilerplate by providing a factory pattern for cart actions.
 * Implements DRY principles and consistent error handling.
 * 
 * Industry Best Practices:
 * - Factory pattern for action creation
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type safety
 * - Saga pattern integration
 */

import { v4 as uuidv4 } from 'uuid';
import { cartStore, getCartStoreActions } from './store';
import { CartSagaBuilder } from './saga';
import { createCartItemValidationStep } from './sagaSteps';
import { CartErrorFactory, CartError } from './errors';
import { sanitizeCartItemMetadata, checkCartSizeLimits } from './utils';
import {
  fetchCart,
  syncCart,
  addCartItem,
  removeCartItem,
  updateCartItem,
  clearCartService,
} from './serviceLayer';
import type {
  CartItem,
  CardCartItem,
  AvatarCartItem,
  DropCartItem,
  DesignSetCartItem,
  AddToCartRequest,
  UpdateCartItemRequest,
  CartOperation,
} from './types';
import type {
  CartActionResult,
  CartActionOptions,
} from './actions';

// ============================================
// Action Factory Configuration
// ============================================

export interface ActionFactoryConfig<TInput, TOutput> {
  /** Operation name for logging and state management */
  operation: CartOperation;
  
  /** Validate input before processing */
  validate?: (input: TInput) => Promise<boolean> | boolean;
  
  /** Transform input to output */
  transform?: (input: TInput) => Promise<TOutput> | TOutput;
  
  /** Execute the action */
  execute: (input: TInput) => Promise<TOutput>;
  
  /** Update store after successful execution */
  updateStore?: (output: TOutput, input: TInput) => void | Promise<void>;
  
  /** Compensate (rollback) on failure */
  compensate?: (input: TInput, output: TOutput) => Promise<void>;
  
  /** Sync to backend after store update */
  syncToBackend?: (input: TInput, output: TOutput) => Promise<void>;
  
  /** Default options */
  defaultOptions?: Partial<CartActionOptions>;
}

// ============================================
// Action Factory
// ============================================

/**
 * Create a cart action using the factory pattern
 */
export function createCartAction<TInput, TOutput>(
  config: ActionFactoryConfig<TInput, TOutput>
) {
  return async (
    input: TInput,
    options: CartActionOptions = {}
  ): Promise<CartActionResult<TOutput>> => {
    const actions = getCartStoreActions();
    const defaultOptions: CartActionOptions = {
      updateStore: true,
      throwOnError: false,
      syncToBackend: false,
      ...config.defaultOptions,
      ...options,
    };

    try {
      // Set loading state
      actions.setLoading(config.operation);
      actions.setError(null);

      // Validate input if validator provided
      if (config.validate) {
        const isValid = await config.validate(input);
        if (!isValid) {
          throw CartErrorFactory.unknownError(
            new Error(`Validation failed for ${config.operation}`),
            { operation: config.operation, input }
          );
        }
      }

      // Transform input if transformer provided
      const transformedInput = config.transform
        ? await config.transform(input)
        : input;

      // Execute the action
      const output = await config.execute(transformedInput as TInput);

      // Update store if enabled
      if (defaultOptions.updateStore && config.updateStore) {
        await config.updateStore(output, transformedInput as TInput);
      }

      // Sync to backend if enabled
      if (defaultOptions.syncToBackend && config.syncToBackend) {
        try {
          await config.syncToBackend(transformedInput as TInput, output);
        } catch (error) {
          console.warn(`Backend sync failed for ${config.operation}:`, error);
          // Don't fail the action if backend sync fails
        }
      }

      // Set success state
      actions.setSuccess();
      actions.setLastOperation(config.operation);

      return {
        success: true,
        data: output,
      };
    } catch (error) {
      const cartError = error instanceof CartError
        ? error
        : CartErrorFactory.unknownError(error, { operation: config.operation });

      actions.setFailure(cartError, config.operation);
      actions.setError(cartError);

      if (defaultOptions.throwOnError) {
        throw cartError;
      }

      return {
        success: false,
        error: cartError,
      };
    }
  };
}

// ============================================
// Helper Functions
// ============================================

/**
 * Create cart item from add to cart request
 * Centralized item creation logic to reduce duplication
 * Includes input sanitization for security
 */
function createCartItemFromRequest(request: AddToCartRequest): CartItem {
  const now = new Date();
  const id = uuidv4();
  const quantity = Math.max(1, Math.min(1000, request.quantity || 1)); // Clamp quantity
  
  // Sanitize metadata to prevent XSS
  const sanitizedMetadata = sanitizeCartItemMetadata(request.metadata);
  
  // Check cart size limits before adding
  const currentItems = cartStore.getState().items;
  const sizeCheck = checkCartSizeLimits([...currentItems, {} as CartItem]); // Check with one more item
  if (!sizeCheck.valid && currentItems.length >= 100) {
    throw CartErrorFactory.invalidItem(
      sizeCheck.reason || 'Cart size limit exceeded',
      { request, sizeCheck }
    );
  }
  
  const baseItem = {
    id,
    quantity,
    addedAt: now,
    updatedAt: now,
  };
  
  switch (request.type) {
    case 'card_listing':
      return {
        ...baseItem,
        type: 'card_listing' as const,
        itemId: request.listingId,
        metadata: sanitizedMetadata,
      } as CardCartItem;
      
    case 'avatar_listing':
      return {
        ...baseItem,
        type: 'avatar_listing' as const,
        itemId: request.listingId,
        metadata: sanitizedMetadata,
      } as AvatarCartItem;
      
    case 'drop_listing':
      return {
        ...baseItem,
        type: 'drop_listing' as const,
        itemId: request.listingId,
        metadata: sanitizedMetadata,
      } as DropCartItem;
      
    case 'design_set':
      return {
        ...baseItem,
        type: 'design_set' as const,
        itemId: request.designSetId,
        metadata: {
          name: sanitizedMetadata.name || '',
          variantType: request.variantType,
          imageUrl: sanitizedMetadata.imageUrl,
        },
      } as DesignSetCartItem;
      
    default:
      throw CartErrorFactory.invalidItem(
        `Unknown item type: ${(request as any).type}`,
        { request }
      );
  }
}

// ============================================
// Pre-configured Action Builders
// ============================================

/**
 * Create add to cart action
 */
export function createAddToCartAction() {
  return createCartAction<AddToCartRequest, CartItem>({
    operation: 'add_item',
    validate: async (request) => {
      if (!request.type || !request.metadata) {
        throw CartErrorFactory.invalidItem('Invalid add to cart request', { request });
      }
      return true;
    },
    transform: async (request) => {
      return createCartItemFromRequest(request);
    },
    execute: async (input: AddToCartRequest) => {
      // Transform the request to cart item (transform function handles this, but we need it here for type safety)
      const item = createCartItemFromRequest(input);
      
      // Validate using saga
      const validationStep = createCartItemValidationStep('validate_item', item);
      const validationSaga = CartSagaBuilder.create('add_item', { item })
        .addStep(validationStep)
        .build();
      
      const validationResult = await validationSaga.execute();
      if (validationResult.status !== 'completed') {
        throw validationResult.error || CartErrorFactory.invalidItem('Validation failed', { item });
      }

      return item;
    },
    updateStore: async (item: CartItem) => {
      const actions = getCartStoreActions();
      actions.addItem(item);
    },
    syncToBackend: async (_, item: CartItem) => {
      await addCartItem(item);
    },
  });
}

/**
 * Create remove from cart action
 */
export function createRemoveFromCartAction() {
  return createCartAction<string, void>({
    operation: 'remove_item',
    validate: async (itemId) => {
      const state = cartStore.getState();
      const item = state.itemsById[itemId];
      if (!item) {
        throw CartErrorFactory.itemNotFound(itemId);
      }
      return true;
    },
    execute: async (_itemId: string) => {
      // Item existence already validated
      return;
    },
    updateStore: async (_, itemId: string) => {
      const actions = getCartStoreActions();
      actions.removeItem(itemId);
    },
    syncToBackend: async (itemId: string) => {
      await removeCartItem(itemId);
    },
  });
}

/**
 * Create update cart item action
 */
export function createUpdateCartItemAction() {
  return createCartAction<UpdateCartItemRequest, CartItem>({
    operation: 'update_item',
    validate: async (request) => {
      const state = cartStore.getState();
      const item = state.itemsById[request.itemId];
      if (!item) {
        throw CartErrorFactory.itemNotFound(request.itemId);
      }
      
      if (request.quantity !== undefined && request.quantity < 1) {
        throw CartErrorFactory.invalidQuantity(request.quantity, { itemId: request.itemId });
      }
      
      return true;
    },
    execute: async (request: UpdateCartItemRequest) => {
      // Validation already done
      return cartStore.getState().itemsById[request.itemId]!;
    },
    updateStore: async (_, request: UpdateCartItemRequest) => {
      const actions = getCartStoreActions();
      const updates: Partial<CartItem> = {};
      if (request.quantity !== undefined) {
        updates.quantity = request.quantity;
      }
      if (request.metadata !== undefined) {
        // Type assertion needed because Partial<union> doesn't match the union type
        updates.metadata = request.metadata as CartItem['metadata'];
      }
      actions.updateItem(request.itemId, updates);
    },
    syncToBackend: async (request: UpdateCartItemRequest) => {
      const updates: Partial<CartItem> = {};
      if (request.quantity !== undefined) {
        updates.quantity = request.quantity;
      }
      if (request.metadata) {
        updates.metadata = request.metadata as any;
      }
      await updateCartItem(request.itemId, updates);
    },
  });
}

/**
 * Create clear cart action
 */
export function createClearCartAction() {
  return createCartAction<void, void>({
    operation: 'clear_cart',
    execute: async () => {
      return;
    },
    updateStore: async () => {
      const actions = getCartStoreActions();
      actions.clearCart();
    },
    syncToBackend: async () => {
      await clearCartService();
    },
  });
}

/**
 * Create load cart action
 */
export function createLoadCartAction() {
  return createCartAction<void, CartItem[]>({
    operation: 'load_cart',
    execute: async () => {
      return await fetchCart();
    },
    updateStore: async (items: CartItem[]) => {
      if (items.length > 0) {
        const actions = getCartStoreActions();
        actions.setItems(items);
      }
    },
    defaultOptions: {
      syncToBackend: false, // Load doesn't need backend sync
    },
  });
}

/**
 * Create sync cart action
 */
export function createSyncCartAction() {
  return createCartAction<void, void>({
    operation: 'sync_cart',
    execute: async () => {
      const items = cartStore.getState().items;
      await syncCart(items);
      return;
    },
    defaultOptions: {
      updateStore: false, // Sync doesn't update store (it syncs from store)
      syncToBackend: true,
    },
  });
}

