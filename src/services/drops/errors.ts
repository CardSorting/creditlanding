/**
 * Drops Error Factory
 * 
 * Centralized error handling for drops operations.
 * Single source of truth for drops-related errors.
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

export enum DropsErrorCode {
  // Drop errors
  DROP_NOT_FOUND = 'DROP_NOT_FOUND',
  DROP_LOAD_FAILED = 'DROP_LOAD_FAILED',
  DROP_CREATE_FAILED = 'DROP_CREATE_FAILED',
  DROP_UPDATE_FAILED = 'DROP_UPDATE_FAILED',
  DROP_DELETE_FAILED = 'DROP_DELETE_FAILED',
  DROP_VALIDATION_FAILED = 'DROP_VALIDATION_FAILED',
  DROP_NOT_LIVE = 'DROP_NOT_LIVE',
  DROP_SOLD_OUT = 'DROP_SOLD_OUT',
  DROP_ENDED = 'DROP_ENDED',
  
  // Purchase errors
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  PURCHASE_INSUFFICIENT_BALANCE = 'PURCHASE_INSUFFICIENT_BALANCE',
  PURCHASE_OUT_OF_STOCK = 'PURCHASE_OUT_OF_STOCK',
  PURCHASE_OWN_DROP = 'PURCHASE_OWN_DROP',
  PURCHASE_ALREADY_BOUGHT = 'PURCHASE_ALREADY_BOUGHT',
  PURCHASE_INVALID_DROP = 'PURCHASE_INVALID_DROP',
  PURCHASE_NOT_STARTED = 'PURCHASE_NOT_STARTED',
  
  // Ownership errors
  OWNERSHIP_NOT_FOUND = 'OWNERSHIP_NOT_FOUND',
  OWNERSHIP_LOAD_FAILED = 'OWNERSHIP_LOAD_FAILED',
  OWNERSHIP_INVALID = 'OWNERSHIP_INVALID',
  
  // Collection errors
  COLLECTION_LOAD_FAILED = 'COLLECTION_LOAD_FAILED',
  COLLECTION_STATS_LOAD_FAILED = 'COLLECTION_STATS_LOAD_FAILED',
  
  // Transfer errors
  TRANSFER_FAILED = 'TRANSFER_FAILED',
  TRANSFER_INVALID_RECIPIENT = 'TRANSFER_INVALID_RECIPIENT',
  TRANSFER_NOT_OWNER = 'TRANSFER_NOT_OWNER',
  TRANSFER_HISTORY_LOAD_FAILED = 'TRANSFER_HISTORY_LOAD_FAILED',
  
  // Activity errors
  ACTIVITY_LOAD_FAILED = 'ACTIVITY_LOAD_FAILED',
  
  // Secondary market errors
  LISTING_CREATE_FAILED = 'LISTING_CREATE_FAILED',
  LISTING_NOT_FOUND = 'LISTING_NOT_FOUND',
  LISTING_PURCHASE_FAILED = 'LISTING_PURCHASE_FAILED',
  LISTING_CANCEL_FAILED = 'LISTING_CANCEL_FAILED',
  LISTING_LOAD_FAILED = 'LISTING_LOAD_FAILED',
  
  // Analytics errors
  ANALYTICS_LOAD_FAILED = 'ANALYTICS_LOAD_FAILED',
  RARITY_LOAD_FAILED = 'RARITY_LOAD_FAILED',
  FLOOR_PRICE_LOAD_FAILED = 'FLOOR_PRICE_LOAD_FAILED',
  
  // Metadata errors
  METADATA_LOAD_FAILED = 'METADATA_LOAD_FAILED',
  METADATA_INVALID = 'METADATA_INVALID',
  METADATA_GENERATION_FAILED = 'METADATA_GENERATION_FAILED',
  
  // User lookup errors
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_SEARCH_FAILED = 'USER_SEARCH_FAILED',
  
  // Validation errors
  INVALID_DESIGN_SET_ID = 'INVALID_DESIGN_SET_ID',
  INVALID_PRICE = 'INVALID_PRICE',
  INVALID_TITLE = 'INVALID_TITLE',
  INVALID_STOCK_LIMIT = 'INVALID_STOCK_LIMIT',
  INVALID_DROP_START_TIME = 'INVALID_DROP_START_TIME',
  INVALID_DROP_END_TIME = 'INVALID_DROP_END_TIME',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Unknown errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface DropsErrorDetails {
  code: DropsErrorCode;
  message: string;
  statusCode?: number;
  retryable?: boolean;
  context?: Record<string, unknown>;
}

/**
 * Drops-specific error class
 */
export class DropsError extends Error {
  code: DropsErrorCode;
  statusCode?: number;
  retryable: boolean;
  context?: Record<string, unknown>;

  constructor(details: DropsErrorDetails) {
    super(details.message);
    this.name = 'DropsError';
    this.code = details.code;
    this.statusCode = details.statusCode;
    this.retryable = details.retryable ?? false;
    this.context = details.context;
  }
}

// ============================================
// Error Factory
// ============================================

/**
 * Centralized drops error factory
 * Provides consistent error creation with proper context
 */
export class DropsErrorFactory {
  /**
   * Create drop not found error
   */
  static createDropNotFoundError(dropId?: string): DropsError {
    return new DropsError({
      code: DropsErrorCode.DROP_NOT_FOUND,
      message: dropId 
        ? `Drop not found: ${dropId}` 
        : 'Drop not found',
      statusCode: 404,
      retryable: false,
      context: { dropId },
    });
  }

  /**
   * Create drop load failed error
   */
  static createDropLoadFailedError(error: unknown, context?: Record<string, unknown>): DropsError {
    const message = error instanceof Error ? error.message : 'Failed to load drops';
    
    return new DropsError({
      code: DropsErrorCode.DROP_LOAD_FAILED,
      message: `Failed to load drops: ${message}`,
      statusCode: 500,
      retryable: true,
      context: { 
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create drop create failed error
   */
  static createDropCreateFailedError(error: unknown, context?: Record<string, unknown>): DropsError {
    const message = error instanceof Error ? error.message : 'Failed to create drop';
    
    return new DropsError({
      code: DropsErrorCode.DROP_CREATE_FAILED,
      message: `Failed to create drop: ${message}`,
      statusCode: 500,
      retryable: true,
      context: {
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create purchase failed error
   */
  static createPurchaseFailedError(
    error: unknown,
    listingId?: string,
    context?: Record<string, unknown>
  ): DropsError {
    const message = error instanceof Error ? error.message : 'Purchase failed';
    
    return new DropsError({
      code: DropsErrorCode.PURCHASE_FAILED,
      message: `Drop purchase failed: ${message}`,
      statusCode: 500,
      retryable: true,
      context: {
        listingId,
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create insufficient balance error
   */
  static createInsufficientBalanceError(
    required: number,
    available: number,
    context?: Record<string, unknown>
  ): DropsError {
    return new DropsError({
      code: DropsErrorCode.PURCHASE_INSUFFICIENT_BALANCE,
      message: `Insufficient balance. Required: ${required}, Available: ${available}`,
      statusCode: 400,
      retryable: false,
      context: {
        required,
        available,
        ...context,
      },
    });
  }

  /**
   * Create out of stock error
   */
  static createOutOfStockError(listingId: string, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.PURCHASE_OUT_OF_STOCK,
      message: 'This drop is out of stock',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create purchase own drop error
   */
  static createPurchaseOwnDropError(listingId: string, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.PURCHASE_OWN_DROP,
      message: 'You cannot purchase your own drop',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create drop not live error
   */
  static createDropNotLiveError(listingId: string, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.DROP_NOT_LIVE,
      message: 'This drop is not yet live',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create drop ended error
   */
  static createDropEndedError(listingId: string, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.DROP_ENDED,
      message: 'This drop has ended',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create invalid price error
   */
  static createInvalidPriceError(price: number, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.INVALID_PRICE,
      message: `Invalid price: ${price}. Price must be between 1 and 10000 credits`,
      statusCode: 400,
      retryable: false,
      context: { price, ...context },
    });
  }

  /**
   * Create invalid title error
   */
  static createInvalidTitleError(context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.INVALID_TITLE,
      message: 'Invalid title. Title must be between 3 and 255 characters',
      statusCode: 400,
      retryable: false,
      context,
    });
  }

  /**
   * Create invalid stock limit error
   */
  static createInvalidStockLimitError(stockLimit: number, context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.INVALID_STOCK_LIMIT,
      message: `Invalid stock limit: ${stockLimit}. Stock limit must be between 1 and 10000`,
      statusCode: 400,
      retryable: false,
      context: { stockLimit, ...context },
    });
  }

  /**
   * Create network error
   */
  static createNetworkError(error: unknown, context?: Record<string, unknown>): DropsError {
    const message = error instanceof Error ? error.message : 'Network request failed';
    
    return new DropsError({
      code: DropsErrorCode.NETWORK_ERROR,
      message: `Network error: ${message}`,
      statusCode: 503,
      retryable: true,
      context: {
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create timeout error
   */
  static createTimeoutError(context?: Record<string, unknown>): DropsError {
    return new DropsError({
      code: DropsErrorCode.TIMEOUT_ERROR,
      message: 'Request timed out. Please try again',
      statusCode: 408,
      retryable: true,
      context,
    });
  }

  /**
   * Create unknown error
   */
  static createUnknownError(error: unknown, context?: Record<string, unknown>): DropsError {
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    
    return new DropsError({
      code: DropsErrorCode.UNKNOWN_ERROR,
      message: `Unknown error: ${message}`,
      statusCode: 500,
      retryable: false,
      context: {
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Convert API error to Drops error
   */
  static fromApiError(apiError: ApiError | Error, context?: Record<string, unknown>): DropsError {
    if (apiError instanceof ApiError) {
      // Map HTTP status codes to drops error codes
      switch (apiError.status) {
        case 404:
          return this.createDropNotFoundError(context?.dropId as string);
        case 400: {
          // Try to extract specific error from message
          const message = apiError.message.toLowerCase();
          if (message.includes('insufficient') || message.includes('balance')) {
            return this.createInsufficientBalanceError(
              context?.required as number || 0,
              context?.available as number || 0,
              context
            );
          }
          if (message.includes('out of stock') || message.includes('stock')) {
            return this.createOutOfStockError(context?.listingId as string, context);
          }
          if (message.includes('not live') || message.includes('upcoming')) {
            return this.createDropNotLiveError(context?.listingId as string, context);
          }
          if (message.includes('ended')) {
            return this.createDropEndedError(context?.listingId as string, context);
          }
          if (message.includes('own') || message.includes('your own')) {
            return this.createPurchaseOwnDropError(context?.listingId as string, context);
          }
          if (message.includes('already') || message.includes('purchased')) {
            return this.createPurchaseFailedError(apiError, context?.listingId as string, context);
          }
          return this.createDropCreateFailedError(apiError, context);
        }
        case 408:
          return this.createTimeoutError(context);
        case 500:
        case 503:
          return this.createNetworkError(apiError, context);
        default:
          return this.createUnknownError(apiError, context);
      }
    }

    // Handle network errors
    if (apiError instanceof Error) {
      if (apiError.message.includes('timeout') || apiError.message.includes('timed out')) {
        return this.createTimeoutError(context);
      }
      
      if (apiError.message.includes('network') || apiError.message.includes('fetch')) {
        return this.createNetworkError(apiError, context);
      }
    }

    return this.createUnknownError(apiError, context);
  }
}
