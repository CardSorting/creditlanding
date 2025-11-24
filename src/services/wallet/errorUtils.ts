/**
 * Wallet Error Utilities
 * 
 * Centralized error handling utilities, type guards, and helpers.
 * Provides consistent error handling patterns across the application.
 * 
 * Industry Best Practices:
 * - Type-safe error guards
 * - Consistent error checking
 * - DRY error handling patterns
 * - Clear error categorization
 */

import { WalletError, WalletErrorCode } from './errors';
import { ApiError } from '../../utils/api';

// ============================================
// Type Guards
// ============================================

/**
 * Type guard to check if error is a WalletError
 */
export function isWalletError(error: unknown): error is WalletError {
  return error instanceof WalletError;
}

/**
 * Type guard to check if error is an ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Type guard to check if error is a standard Error
 */
export function isError(error: unknown): error is Error {
  return error instanceof Error;
}

/**
 * Type guard to check if error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (isWalletError(error)) {
    return error.retryable === true;
  }
  
  if (isApiError(error)) {
    // Retry on network errors and server errors
    const retryableStatuses = [408, 429, 500, 502, 503, 504];
    return retryableStatuses.includes(error.status ?? 0);
  }
  
  return false;
}

/**
 * Type guard to check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (isWalletError(error)) {
    return error.code === WalletErrorCode.NETWORK_ERROR || 
           error.code === WalletErrorCode.TIMEOUT_ERROR;
  }
  
  if (isApiError(error)) {
    const networkStatuses = [408, 502, 503, 504];
    return networkStatuses.includes(error.status ?? 0);
  }
  
  if (isError(error)) {
    const message = error.message.toLowerCase();
    return message.includes('network') || 
           message.includes('timeout') || 
           message.includes('fetch failed');
  }
  
  return false;
}

/**
 * Type guard to check if error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  if (isApiError(error)) {
    return error.status === 401 || error.status === 403;
  }
  
  if (isWalletError(error)) {
    return error.statusCode === 401 || error.statusCode === 403;
  }
  
  return false;
}

/**
 * Type guard to check if error is a validation error
 */
export function isValidationError(error: unknown): boolean {
  if (isApiError(error)) {
    return error.status === 400 || error.status === 422;
  }
  
  if (isWalletError(error)) {
    return error.statusCode === 400 || 
           error.statusCode === 422 ||
           error.code === WalletErrorCode.INVALID_AMOUNT ||
           error.code === WalletErrorCode.INVALID_USER_ID;
  }
  
  return false;
}

/**
 * Type guard to check if error is a rate limit error
 */
export function isRateLimitError(error: unknown): boolean {
  if (isApiError(error)) {
    return error.status === 429;
  }
  
  if (isWalletError(error)) {
    return error.statusCode === 429 ||
           error.code === WalletErrorCode.CLAIM_COOLDOWN_ACTIVE ||
           error.code === WalletErrorCode.CLAIM_DAILY_LIMIT_REACHED ||
           error.code === WalletErrorCode.CLAIM_WEEKLY_CAP_REACHED;
  }
  
  return false;
}

// ============================================
// Error Extraction Utilities
// ============================================

/**
 * Extract error message from any error type
 */
export function getErrorMessage(error: unknown, fallback = 'An unknown error occurred'): string {
  if (isWalletError(error) || isApiError(error) || isError(error)) {
    return error.message || fallback;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return fallback;
}

/**
 * Extract error code from any error type
 */
export function getErrorCode(error: unknown): string | undefined {
  if (isWalletError(error)) {
    return error.code;
  }
  
  if (isApiError(error)) {
    return `HTTP_${error.status}`;
  }
  
  return undefined;
}

/**
 * Extract status code from any error type
 */
export function getStatusCode(error: unknown): number | undefined {
  if (isWalletError(error)) {
    return error.statusCode;
  }
  
  if (isApiError(error)) {
    return error.status;
  }
  
  return undefined;
}

/**
 * Extract error context from any error type
 */
export function getErrorContext(error: unknown): Record<string, unknown> {
  if (isWalletError(error)) {
    return error.context || {};
  }
  
  if (isApiError(error)) {
    return { 
      status: error.status,
      requestId: error.requestId,
      details: error.details,
    };
  }
  
  return {};
}

// ============================================
// Error Categorization
// ============================================

export enum ErrorCategory {
  NETWORK = 'network',
  AUTHENTICATION = 'authentication',
  VALIDATION = 'validation',
  RATE_LIMIT = 'rate_limit',
  SERVER = 'server',
  CLIENT = 'client',
  UNKNOWN = 'unknown',
}

/**
 * Categorize error for better error handling
 */
export function categorizeError(error: unknown): ErrorCategory {
  if (isNetworkError(error)) {
    return ErrorCategory.NETWORK;
  }
  
  if (isAuthError(error)) {
    return ErrorCategory.AUTHENTICATION;
  }
  
  if (isValidationError(error)) {
    return ErrorCategory.VALIDATION;
  }
  
  if (isRateLimitError(error)) {
    return ErrorCategory.RATE_LIMIT;
  }
  
  if (isApiError(error) || isWalletError(error)) {
    const status = getStatusCode(error);
    if (status && status >= 500) {
      return ErrorCategory.SERVER;
    }
    if (status && status >= 400) {
      return ErrorCategory.CLIENT;
    }
  }
  
  return ErrorCategory.UNKNOWN;
}

// ============================================
// Error Handling Helpers
// ============================================

/**
 * Safe error handler that extracts all error information
 */
export function handleWalletError(
  error: unknown,
  context?: Record<string, unknown>
): {
  message: string;
  code?: string;
  statusCode?: number;
  category: ErrorCategory;
  retryable: boolean;
  context: Record<string, unknown>;
} {
  return {
    message: getErrorMessage(error),
    code: getErrorCode(error),
    statusCode: getStatusCode(error),
    category: categorizeError(error),
    retryable: isRetryableError(error),
    context: {
      ...getErrorContext(error),
      ...context,
    },
  };
}

/**
 * Check if error should be shown to user
 * Some errors are internal and should not be displayed
 */
export function shouldShowErrorToUser(error: unknown): boolean {
  if (isWalletError(error)) {
    // Don't show unknown errors to users
    return error.code !== WalletErrorCode.UNKNOWN_ERROR;
  }
  
  if (isApiError(error)) {
    // Show client errors, but not server errors
    return error.status !== undefined && error.status < 500;
  }
  
  // Show standard errors
  return isError(error);
}

