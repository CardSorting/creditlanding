/**
 * Cart Error Factory
 * 
 * Centralized error handling for cart operations.
 * Single source of truth for cart-related errors.
 * 
 * Industry Best Practices:
 * - Centralized error definitions
 * - Consistent error messages
 * - Type-safe error creation
 * - Clear error context
 */

import { ApiError } from '../../utils/api';

// ============================================
// Error Types
// ============================================

export enum CartErrorCode {
  // Item errors
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
  ITEM_ALREADY_IN_CART = 'ITEM_ALREADY_IN_CART',
  ITEM_INVALID = 'ITEM_INVALID',
  ITEM_TYPE_INVALID = 'ITEM_TYPE_INVALID',
  
  // Quantity errors
  QUANTITY_INVALID = 'QUANTITY_INVALID',
  QUANTITY_EXCEEDED = 'QUANTITY_EXCEEDED',
  QUANTITY_OUT_OF_STOCK = 'QUANTITY_OUT_OF_STOCK',
  
  // Cart errors
  CART_LOAD_FAILED = 'CART_LOAD_FAILED',
  CART_SAVE_FAILED = 'CART_SAVE_FAILED',
  CART_SYNC_FAILED = 'CART_SYNC_FAILED',
  CART_CLEAR_FAILED = 'CART_CLEAR_FAILED',
  
  // Checkout errors
  CHECKOUT_FAILED = 'CHECKOUT_FAILED',
  CHECKOUT_INSUFFICIENT_BALANCE = 'CHECKOUT_INSUFFICIENT_BALANCE',
  CHECKOUT_ITEM_UNAVAILABLE = 'CHECKOUT_ITEM_UNAVAILABLE',
  CHECKOUT_VALIDATION_FAILED = 'CHECKOUT_VALIDATION_FAILED',
  
  // Validation errors
  INVALID_ITEM_ID = 'INVALID_ITEM_ID',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  INVALID_METADATA = 'INVALID_METADATA',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Storage errors
  STORAGE_ERROR = 'STORAGE_ERROR',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  
  // Unknown errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface CartErrorDetails {
  code: CartErrorCode;
  message: string;
  statusCode?: number;
  retryable?: boolean;
  context?: Record<string, unknown>;
}

/**
 * Cart-specific error class
 */
export class CartError extends Error {
  code: CartErrorCode;
  statusCode?: number;
  retryable: boolean;
  context?: Record<string, unknown>;

  constructor(details: CartErrorDetails) {
    super(details.message);
    this.name = 'CartError';
    this.code = details.code;
    this.statusCode = details.statusCode;
    this.retryable = details.retryable ?? false;
    this.context = details.context;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, CartError);
    }
  }

  /**
   * Check if error is retryable
   */
  isRetryable(): boolean {
    return this.retryable;
  }

  /**
   * Get error context
   */
  getContext(): Record<string, unknown> | undefined {
    return this.context;
  }
}

// ============================================
// Error Factory
// ============================================

/**
 * Cart error factory
 * Creates standardized cart errors with consistent structure
 */
export class CartErrorFactory {
  /**
   * Create error from API error
   */
  static fromApiError(error: ApiError, context?: Record<string, unknown>): CartError {
    const code = this.mapApiErrorToCartError(error);
    const retryable = error.statusCode && error.statusCode >= 500;
    
    return new CartError({
      code,
      message: error.message || 'Cart operation failed',
      statusCode: error.statusCode,
      retryable,
      context: {
        ...context,
        originalError: error,
      },
    });
  }

  /**
   * Map API error to cart error code
   */
  private static mapApiErrorToCartError(error: ApiError): CartErrorCode {
    if (error.statusCode === 404) {
      return CartErrorCode.ITEM_NOT_FOUND;
    }
    if (error.statusCode === 400) {
      return CartErrorCode.ITEM_INVALID;
    }
    if (error.statusCode === 409) {
      return CartErrorCode.ITEM_ALREADY_IN_CART;
    }
    if (error.statusCode === 422) {
      return CartErrorCode.CHECKOUT_VALIDATION_FAILED;
    }
    if (error.statusCode === 402 || error.statusCode === 403) {
      return CartErrorCode.CHECKOUT_INSUFFICIENT_BALANCE;
    }
    if (error.statusCode && error.statusCode >= 500) {
      return CartErrorCode.NETWORK_ERROR;
    }
    return CartErrorCode.UNKNOWN_ERROR;
  }

  /**
   * Create item not found error
   */
  static itemNotFound(itemId: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.ITEM_NOT_FOUND,
      message: `Cart item not found: ${itemId}`,
      retryable: false,
      context: {
        itemId,
        ...context,
      },
    });
  }

  /**
   * Create item already in cart error
   */
  static itemAlreadyInCart(itemId: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.ITEM_ALREADY_IN_CART,
      message: `Item already in cart: ${itemId}`,
      retryable: false,
      context: {
        itemId,
        ...context,
      },
    });
  }

  /**
   * Create invalid item error
   */
  static invalidItem(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.ITEM_INVALID,
      message: `Invalid cart item: ${reason}`,
      retryable: false,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create invalid quantity error
   */
  static invalidQuantity(quantity: number, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.QUANTITY_INVALID,
      message: `Invalid quantity: ${quantity}. Must be greater than 0.`,
      retryable: false,
      context: {
        quantity,
        ...context,
      },
    });
  }

  /**
   * Create quantity exceeded error
   */
  static quantityExceeded(maxQuantity: number, requested: number, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.QUANTITY_EXCEEDED,
      message: `Quantity exceeded: requested ${requested}, maximum ${maxQuantity}`,
      retryable: false,
      context: {
        maxQuantity,
        requested,
        ...context,
      },
    });
  }

  /**
   * Create out of stock error
   */
  static outOfStock(itemId: string, available: number, requested: number, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.QUANTITY_OUT_OF_STOCK,
      message: `Out of stock: requested ${requested}, available ${available}`,
      retryable: false,
      context: {
        itemId,
        available,
        requested,
        ...context,
      },
    });
  }

  /**
   * Create cart load failed error
   */
  static cartLoadFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CART_LOAD_FAILED,
      message: `Failed to load cart: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create cart save failed error
   */
  static cartSaveFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CART_SAVE_FAILED,
      message: `Failed to save cart: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create cart sync failed error
   */
  static cartSyncFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CART_SYNC_FAILED,
      message: `Failed to sync cart: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create cart clear failed error
   */
  static cartClearFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CART_CLEAR_FAILED,
      message: `Failed to clear cart: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create checkout failed error
   */
  static checkoutFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CHECKOUT_FAILED,
      message: `Checkout failed: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create checkout validation failed error
   */
  static checkoutValidationFailed(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CHECKOUT_VALIDATION_FAILED,
      message: `Checkout validation failed: ${reason}`,
      retryable: false,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create insufficient balance error
   */
  static insufficientBalance(required: number, available: number, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CHECKOUT_INSUFFICIENT_BALANCE,
      message: `Insufficient balance: required ${required}, available ${available}`,
      retryable: false,
      context: {
        required,
        available,
        ...context,
      },
    });
  }

  /**
   * Create item unavailable error
   */
  static itemUnavailable(itemId: string, reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.CHECKOUT_ITEM_UNAVAILABLE,
      message: `Item unavailable: ${reason}`,
      retryable: false,
      context: {
        itemId,
        reason,
        ...context,
      },
    });
  }

  /**
   * Create storage error
   */
  static storageError(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.STORAGE_ERROR,
      message: `Storage error: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create network error
   */
  static networkError(reason: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.NETWORK_ERROR,
      message: `Network error: ${reason}`,
      retryable: true,
      context: {
        reason,
        ...context,
      },
    });
  }

  /**
   * Create timeout error
   */
  static timeoutError(operation: string, context?: Record<string, unknown>): CartError {
    return new CartError({
      code: CartErrorCode.TIMEOUT_ERROR,
      message: `Operation timed out: ${operation}`,
      retryable: true,
      context: {
        operation,
        ...context,
      },
    });
  }

  /**
   * Create unknown error
   */
  static unknownError(error: unknown, context?: Record<string, unknown>): CartError {
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    return new CartError({
      code: CartErrorCode.UNKNOWN_ERROR,
      message,
      retryable: false,
      context: {
        originalError: error,
        ...context,
      },
    });
  }
}

