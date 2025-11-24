/**
 * Wallet Error Factory
 * 
 * Centralized error handling for wallet operations.
 * Single source of truth for wallet-related errors.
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

export enum WalletErrorCode {
  // Wallet errors
  WALLET_NOT_FOUND = 'WALLET_NOT_FOUND',
  WALLET_LOAD_FAILED = 'WALLET_LOAD_FAILED',
  WALLET_UPDATE_FAILED = 'WALLET_UPDATE_FAILED',
  
  // Balance errors
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INVALID_BALANCE = 'INVALID_BALANCE',
  BALANCE_CALCULATION_FAILED = 'BALANCE_CALCULATION_FAILED',
  
  // Transaction errors
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  TRANSACTION_NOT_FOUND = 'TRANSACTION_NOT_FOUND',
  TRANSACTION_LOAD_FAILED = 'TRANSACTION_LOAD_FAILED',
  TRANSACTION_VALIDATION_FAILED = 'TRANSACTION_VALIDATION_FAILED',
  TRANSACTION_ROLLBACK_FAILED = 'TRANSACTION_ROLLBACK_FAILED',
  TRANSACTION_TIMEOUT = 'TRANSACTION_TIMEOUT',
  TRANSACTION_DUPLICATE = 'TRANSACTION_DUPLICATE',
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  SALE_FAILED = 'SALE_FAILED',
  REFUND_FAILED = 'REFUND_FAILED',
  
  // Claim errors
  CLAIM_COOLDOWN_ACTIVE = 'CLAIM_COOLDOWN_ACTIVE',
  CLAIM_DAILY_LIMIT_REACHED = 'CLAIM_DAILY_LIMIT_REACHED',
  CLAIM_WEEKLY_CAP_REACHED = 'CLAIM_WEEKLY_CAP_REACHED',
  CLAIM_FAILED = 'CLAIM_FAILED',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Validation errors
  INVALID_USER_ID = 'INVALID_USER_ID',
  INVALID_AMOUNT = 'INVALID_AMOUNT',
  
  // Unknown errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface WalletErrorDetails {
  code: WalletErrorCode;
  message: string;
  statusCode?: number;
  retryable?: boolean;
  context?: Record<string, unknown>;
}

/**
 * Wallet-specific error class
 */
export class WalletError extends Error {
  code: WalletErrorCode;
  statusCode?: number;
  retryable: boolean;
  context?: Record<string, unknown>;

  constructor(details: WalletErrorDetails) {
    super(details.message);
    this.name = 'WalletError';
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
 * Centralized wallet error factory
 * Provides consistent error creation with proper context
 */
export class WalletErrorFactory {
  /**
   * Create wallet not found error
   */
  static createWalletNotFoundError(userId?: string): WalletError {
    return new WalletError({
      code: WalletErrorCode.WALLET_NOT_FOUND,
      message: userId 
        ? `Wallet not found for user: ${userId}` 
        : 'Wallet not found',
      statusCode: 404,
      retryable: false,
      context: { userId },
    });
  }

  /**
   * Create wallet load failed error
   */
  static createWalletLoadFailedError(error: unknown, context?: Record<string, unknown>): WalletError {
    const message = error instanceof Error ? error.message : 'Failed to load wallet';
    
    return new WalletError({
      code: WalletErrorCode.WALLET_LOAD_FAILED,
      message: `Failed to load wallet: ${message}`,
      statusCode: 500,
      retryable: true,
      context: { 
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
  ): WalletError {
    return new WalletError({
      code: WalletErrorCode.INSUFFICIENT_BALANCE,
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
   * Create claim cooldown active error
   */
  static createClaimCooldownError(
    hoursUntilNext: number,
    context?: Record<string, unknown>
  ): WalletError {
    return new WalletError({
      code: WalletErrorCode.CLAIM_COOLDOWN_ACTIVE,
      message: `Daily claim cooldown active. Next claim available in ${hoursUntilNext.toFixed(1)} hours`,
      statusCode: 429,
      retryable: false,
      context: { 
        hoursUntilNext,
        ...context,
      },
    });
  }

  /**
   * Create claim daily limit reached error
   */
  static createClaimDailyLimitError(context?: Record<string, unknown>): WalletError {
    return new WalletError({
      code: WalletErrorCode.CLAIM_DAILY_LIMIT_REACHED,
      message: 'Daily claim limit reached. Please try again tomorrow',
      statusCode: 429,
      retryable: false,
      context,
    });
  }

  /**
   * Create claim weekly cap reached error
   */
  static createClaimWeeklyCapError(context?: Record<string, unknown>): WalletError {
    return new WalletError({
      code: WalletErrorCode.CLAIM_WEEKLY_CAP_REACHED,
      message: 'Weekly claim cap reached. Please try again next week',
      statusCode: 429,
      retryable: false,
      context,
    });
  }

  /**
   * Create claim failed error
   */
  static createClaimFailedError(error: unknown, context?: Record<string, unknown>): WalletError {
    const message = error instanceof Error ? error.message : 'Failed to claim daily credits';
    
    return new WalletError({
      code: WalletErrorCode.CLAIM_FAILED,
      message: `Claim failed: ${message}`,
      statusCode: 500,
      retryable: true,
      context: { 
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create transaction failed error
   */
  static createTransactionFailedError(error: unknown, context?: Record<string, unknown>): WalletError {
    const message = error instanceof Error ? error.message : 'Transaction failed';
    
    return new WalletError({
      code: WalletErrorCode.TRANSACTION_FAILED,
      message: `Transaction failed: ${message}`,
      statusCode: 500,
      retryable: true,
      context: { 
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create transaction validation failed error
   */
  static createTransactionValidationError(
    reason: string,
    context?: Record<string, unknown>
  ): WalletError {
    return new WalletError({
      code: WalletErrorCode.TRANSACTION_VALIDATION_FAILED,
      message: `Transaction validation failed: ${reason}`,
      statusCode: 400,
      retryable: false,
      context,
    });
  }

  /**
   * Create transaction rollback failed error
   */
  static createTransactionRollbackError(
    error: unknown,
    context?: Record<string, unknown>
  ): WalletError {
    const message = error instanceof Error ? error.message : 'Transaction rollback failed';
    
    return new WalletError({
      code: WalletErrorCode.TRANSACTION_ROLLBACK_FAILED,
      message: `Transaction rollback failed: ${message}`,
      statusCode: 500,
      retryable: false,
      context: {
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create transaction timeout error
   */
  static createTransactionTimeoutError(context?: Record<string, unknown>): WalletError {
    return new WalletError({
      code: WalletErrorCode.TRANSACTION_TIMEOUT,
      message: 'Transaction timed out. Please try again',
      statusCode: 408,
      retryable: true,
      context,
    });
  }

  /**
   * Create duplicate transaction error
   */
  static createDuplicateTransactionError(
    transactionId: string,
    context?: Record<string, unknown>
  ): WalletError {
    return new WalletError({
      code: WalletErrorCode.TRANSACTION_DUPLICATE,
      message: `Duplicate transaction detected: ${transactionId}`,
      statusCode: 409,
      retryable: false,
      context: {
        transactionId,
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
  ): WalletError {
    const message = error instanceof Error ? error.message : 'Purchase failed';
    
    return new WalletError({
      code: WalletErrorCode.PURCHASE_FAILED,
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
   * Create sale failed error
   */
  static createSaleFailedError(
    error: unknown,
    listingId?: string,
    context?: Record<string, unknown>
  ): WalletError {
    const message = error instanceof Error ? error.message : 'Sale failed';
    
    return new WalletError({
      code: WalletErrorCode.SALE_FAILED,
      message: `Sale failed: ${message}`,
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
   * Create refund failed error
   */
  static createRefundFailedError(
    error: unknown,
    transactionId?: string,
    context?: Record<string, unknown>
  ): WalletError {
    const message = error instanceof Error ? error.message : 'Refund failed';
    
    return new WalletError({
      code: WalletErrorCode.REFUND_FAILED,
      message: `Refund failed: ${message}`,
      statusCode: 500,
      retryable: true,
      context: {
        transactionId,
        originalError: String(error),
        ...context,
      },
    });
  }

  /**
   * Create network error
   */
  static createNetworkError(error: unknown, context?: Record<string, unknown>): WalletError {
    const message = error instanceof Error ? error.message : 'Network request failed';
    
    return new WalletError({
      code: WalletErrorCode.NETWORK_ERROR,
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
  static createTimeoutError(context?: Record<string, unknown>): WalletError {
    return new WalletError({
      code: WalletErrorCode.TIMEOUT_ERROR,
      message: 'Request timed out. Please try again',
      statusCode: 408,
      retryable: true,
      context,
    });
  }

  /**
   * Create invalid amount error
   */
  static createInvalidAmountError(amount: number, context?: Record<string, unknown>): WalletError {
    return new WalletError({
      code: WalletErrorCode.INVALID_AMOUNT,
      message: `Invalid amount: ${amount}. Amount must be positive`,
      statusCode: 400,
      retryable: false,
      context: { amount, ...context },
    });
  }

  /**
   * Create unknown error
   */
  static createUnknownError(error: unknown, context?: Record<string, unknown>): WalletError {
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    
    return new WalletError({
      code: WalletErrorCode.UNKNOWN_ERROR,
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
   * Convert API error to Wallet error
   */
  static fromApiError(apiError: ApiError | Error, context?: Record<string, unknown>): WalletError {
    if (apiError instanceof ApiError) {
      // Map HTTP status codes to wallet error codes
      switch (apiError.status) {
        case 404:
          return this.createWalletNotFoundError(context?.userId as string);
        case 408:
          return this.createTimeoutError(context);
        case 429: {
          // Try to extract cooldown info from error message
          const message = apiError.message.toLowerCase();
          if (message.includes('cooldown') || message.includes('hours')) {
            const hoursMatch = message.match(/(\d+(?:\.\d+)?)/);
            const hours = hoursMatch ? parseFloat(hoursMatch[1]) : 24;
            return this.createClaimCooldownError(hours, context);
          }
          return this.createClaimDailyLimitError(context);
        }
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
