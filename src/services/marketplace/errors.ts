/**
 * Marketplace Error Factory
 * 
 * Centralized error handling for marketplace operations.
 * Single source of truth for marketplace-related errors.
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

export enum MarketplaceErrorCode {
  // Listing errors
  LISTING_NOT_FOUND = 'LISTING_NOT_FOUND',
  LISTING_LOAD_FAILED = 'LISTING_LOAD_FAILED',
  LISTING_CREATE_FAILED = 'LISTING_CREATE_FAILED',
  LISTING_UPDATE_FAILED = 'LISTING_UPDATE_FAILED',
  LISTING_DELETE_FAILED = 'LISTING_DELETE_FAILED',
  LISTING_VALIDATION_FAILED = 'LISTING_VALIDATION_FAILED',
  
  // Purchase errors
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  PURCHASE_INSUFFICIENT_BALANCE = 'PURCHASE_INSUFFICIENT_BALANCE',
  PURCHASE_OUT_OF_STOCK = 'PURCHASE_OUT_OF_STOCK',
  PURCHASE_OWN_LISTING = 'PURCHASE_OWN_LISTING',
  PURCHASE_ALREADY_BOUGHT = 'PURCHASE_ALREADY_BOUGHT',
  PURCHASE_INVALID_LISTING = 'PURCHASE_INVALID_LISTING',
  
  // Filter errors
  FILTER_INVALID = 'FILTER_INVALID',
  SEARCH_INVALID = 'SEARCH_INVALID',
  
  // Wallet errors
  WALLET_LOAD_FAILED = 'WALLET_LOAD_FAILED',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Validation errors
  INVALID_DESIGN_SET_ID = 'INVALID_DESIGN_SET_ID',
  INVALID_PRICE = 'INVALID_PRICE',
  INVALID_TITLE = 'INVALID_TITLE',
  
  // Unknown errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface MarketplaceErrorDetails {
  code: MarketplaceErrorCode;
  message: string;
  statusCode?: number;
  retryable?: boolean;
  context?: Record<string, unknown>;
}

/**
 * Marketplace-specific error class
 */
export class MarketplaceError extends Error {
  code: MarketplaceErrorCode;
  statusCode?: number;
  retryable: boolean;
  context?: Record<string, unknown>;

  constructor(details: MarketplaceErrorDetails) {
    super(details.message);
    this.name = 'MarketplaceError';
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
 * Centralized marketplace error factory
 * Provides consistent error creation with proper context
 */
export class MarketplaceErrorFactory {
  /**
   * Create listing not found error
   */
  static createListingNotFoundError(listingId?: string): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.LISTING_NOT_FOUND,
      message: listingId 
        ? `Listing not found: ${listingId}` 
        : 'Listing not found',
      statusCode: 404,
      retryable: false,
      context: { listingId },
    });
  }

  /**
   * Create listing load failed error
   */
  static createListingLoadFailedError(error: unknown, context?: Record<string, unknown>): MarketplaceError {
    const message = error instanceof Error ? error.message : 'Failed to load listings';
    
    return new MarketplaceError({
      code: MarketplaceErrorCode.LISTING_LOAD_FAILED,
      message: `Failed to load listings: ${message}`,
      statusCode: 500,
      retryable: true,
      context: { 
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create listing create failed error
   */
  static createListingCreateFailedError(error: unknown, context?: Record<string, unknown>): MarketplaceError {
    const message = error instanceof Error ? error.message : 'Failed to create listing';
    
    return new MarketplaceError({
      code: MarketplaceErrorCode.LISTING_CREATE_FAILED,
      message: `Failed to create listing: ${message}`,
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
  ): MarketplaceError {
    const message = error instanceof Error ? error.message : 'Purchase failed';
    
    return new MarketplaceError({
      code: MarketplaceErrorCode.PURCHASE_FAILED,
      message: `Purchase failed: ${message}`,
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
  ): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.PURCHASE_INSUFFICIENT_BALANCE,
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
  static createOutOfStockError(listingId: string, context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.PURCHASE_OUT_OF_STOCK,
      message: 'This listing is out of stock',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create purchase own listing error
   */
  static createPurchaseOwnListingError(listingId: string, context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.PURCHASE_OWN_LISTING,
      message: 'You cannot purchase your own listing',
      statusCode: 400,
      retryable: false,
      context: {
        listingId,
        ...context,
      },
    });
  }

  /**
   * Create already bought error
   */
  static createAlreadyBoughtError(listingId: string, context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.PURCHASE_ALREADY_BOUGHT,
      message: 'You have already purchased this listing',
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
  static createInvalidPriceError(price: number, context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.INVALID_PRICE,
      message: `Invalid price: ${price}. Price must be between 1 and 10000 credits`,
      statusCode: 400,
      retryable: false,
      context: { price, ...context },
    });
  }

  /**
   * Create invalid title error
   */
  static createInvalidTitleError(context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.INVALID_TITLE,
      message: 'Invalid title. Title must be between 3 and 255 characters',
      statusCode: 400,
      retryable: false,
      context,
    });
  }

  /**
   * Create network error
   */
  static createNetworkError(error: unknown, context?: Record<string, unknown>): MarketplaceError {
    const message = error instanceof Error ? error.message : 'Network request failed';
    
    return new MarketplaceError({
      code: MarketplaceErrorCode.NETWORK_ERROR,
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
  static createTimeoutError(context?: Record<string, unknown>): MarketplaceError {
    return new MarketplaceError({
      code: MarketplaceErrorCode.TIMEOUT_ERROR,
      message: 'Request timed out. Please try again',
      statusCode: 408,
      retryable: true,
      context,
    });
  }

  /**
   * Create unknown error
   */
  static createUnknownError(error: unknown, context?: Record<string, unknown>): MarketplaceError {
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    
    return new MarketplaceError({
      code: MarketplaceErrorCode.UNKNOWN_ERROR,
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
   * Convert API error to Marketplace error
   */
  static fromApiError(apiError: ApiError | Error, context?: Record<string, unknown>): MarketplaceError {
    if (apiError instanceof ApiError) {
      // Map HTTP status codes to marketplace error codes
      switch (apiError.status) {
        case 404:
          return this.createListingNotFoundError(context?.listingId as string);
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
          if (message.includes('own') || message.includes('your own')) {
            return this.createPurchaseOwnListingError(context?.listingId as string, context);
          }
          if (message.includes('already') || message.includes('purchased')) {
            return this.createAlreadyBoughtError(context?.listingId as string, context);
          }
          return this.createListingCreateFailedError(apiError, context);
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
