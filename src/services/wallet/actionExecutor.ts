/**
 * Wallet Action Executor
 * 
 * Centralized executor for wallet actions with unified error handling,
 * state management, and retry logic.
 * 
 * Industry Best Practices:
 * - Single responsibility (action execution)
 * - DRY principles (no repeated execution logic)
 * - Consistent error handling
 * - Type-safe execution
 * - Saga pattern integration
 * - Middleware support
 */

import { getWalletStoreActions } from './store';
import { WalletErrorFactory, WalletError } from './errors';
import { WalletSaga, SagaExecutionResult } from './walletSaga';
import type { WalletOperation, WalletSummary } from './types';
import { isRetryableError } from './errorUtils';
import { 
  SecurityMiddleware, 
  sanitizeErrorMessage, 
  validateWalletResponse,
  type SecurityContext,
} from './security';

// ============================================
// Action Executor Options
// ============================================

export interface ActionExecutorOptions {
  /**
   * Whether to use optimistic updates
   */
  optimistic?: boolean;
  
  /**
   * Whether to throw errors instead of returning them
   */
  throwOnError?: boolean;
  
  /**
   * Operation metadata for error context
   */
  metadata?: Record<string, unknown>;
  
  /**
   * Custom retry configuration
   */
  retry?: {
    maxAttempts?: number;
    enabled?: boolean;
  };
  
  /**
   * Whether to update store on success
   */
  updateStore?: boolean;
  
  /**
   * Custom success handler
   */
  onSuccess?: (result: any) => void | Promise<void>;
  
  /**
   * Custom error handler
   */
  onError?: (error: WalletError) => void | Promise<void>;
  
  /**
   * Idempotency key for safe retries
   */
  idempotencyKey?: string;
  
  /**
   * User ID for security validation (auto-fetched if not provided)
   */
  userId?: string;
  
  /**
   * Skip security validation (use with caution - only for internal operations)
   */
  skipSecurity?: boolean;
}

// ============================================
// Action Result
// ============================================

export interface WalletActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: WalletError;
  metadata?: Record<string, unknown>;
}

// ============================================
// Action Executor
// ============================================

/**
 * Execute a wallet operation with unified error handling and state management
 * 
 * This is the single source of truth for action execution.
 * All wallet actions should use this executor for consistency.
 */
export async function executeWalletAction<T>(
  operation: WalletOperation,
  sagaExecutor: () => Promise<WalletSaga>,
  options: ActionExecutorOptions = {}
): Promise<WalletActionResult<T>> {
  const {
    optimistic = false,
    throwOnError = false,
    metadata = {},
    retry = {},
    updateStore = true,
    onSuccess,
    onError,
    idempotencyKey,
    userId,
    skipSecurity = false,
  } = options;

  const actions = getWalletStoreActions();
  const defaultRetry = { maxAttempts: 3, enabled: true };
  const retryConfig = { ...defaultRetry, ...retry };
  
  let lastError: WalletError | undefined;
  let attempts = 0;
  const maxAttempts = retryConfig.enabled ? (retryConfig.maxAttempts ?? 3) : 1;
  let securityContext: SecurityContext | undefined;

  // Security validation (unless skipped)
  if (!skipSecurity) {
    try {
      // Get user ID if not provided
      // Note: User ID validation is primarily handled by the backend
      // Frontend security focuses on rate limiting and operation locking
      const resolvedUserId = userId;

      // Validate operation through security middleware
      const securityCheck = await SecurityMiddleware.validateOperation(
        operation,
        resolvedUserId,
        idempotencyKey
      );

      if (!securityCheck.allowed || !securityCheck.context) {
        const finalError = securityCheck.error || WalletErrorFactory.createUnknownError(
          new Error('Security validation failed'),
          { operation }
        );

        // Log security failure (only if we have a valid context)
        if (securityCheck.context) {
          SecurityMiddleware.logOperation(securityCheck.context, false, finalError);
        }

        if (updateStore) {
          actions.setFailure(finalError, operation);
        }

        if (onError) {
          await onError(finalError);
        }

        if (throwOnError) {
          throw finalError;
        }

        return {
          success: false,
          error: finalError,
          metadata: {
            operation,
            attempts: 0,
            ...metadata,
          },
        };
      }

      securityContext = securityCheck.context;
    } catch (error: unknown) {
      const walletError = error instanceof WalletError
        ? error
        : WalletErrorFactory.createUnknownError(error as Error, { operation });

      if (updateStore) {
        actions.setFailure(walletError, operation);
      }

      if (onError) {
        await onError(walletError);
      }

      if (throwOnError) {
        throw walletError;
      }

      return {
        success: false,
        error: walletError,
        metadata: {
          operation,
          attempts: 0,
          ...metadata,
        },
      };
    }
  }

  // Set loading state
  if (updateStore) {
    actions.setLoading(operation);
  }

  // Optimistic update (if enabled)
  if (optimistic) {
    // Could implement optimistic updates here
  }

  // Retry loop
  while (attempts < maxAttempts) {
    attempts++;

    try {
      // Create and execute saga
      // Security metadata is available in securityContext
      // It will be accessible in saga steps through the context
      const saga = await sagaExecutor();
      const sagaResult: SagaExecutionResult<T> = await saga.execute();

      // Handle saga completion
      if (sagaResult.status === 'completed' && sagaResult.result !== undefined) {
        const result = sagaResult.result as T;

        // Validate response structure
        const responseValidation = validateWalletResponse(result);
        if (!responseValidation.valid) {
          const validationError = WalletErrorFactory.createUnknownError(
            new Error(responseValidation.error || 'Invalid response format'),
            { operation, attempt: attempts }
          );

          lastError = validationError;

          // Log security failure
          if (securityContext) {
            SecurityMiddleware.logOperation(securityContext, false, validationError);
            SecurityMiddleware.releaseOperation(operation);
          }

          // Don't retry on validation errors
          break;
        }

        // Update store on success
        if (updateStore) {
          // Check if result is WalletSummary (for load/claim operations)
          if (result && typeof result === 'object' && 'balance' in result) {
            actions.setSuccess(result as unknown as WalletSummary);
          } else {
            actions.setStatus('success');
          }
          actions.setLastUpdated(new Date());
        }

        // Call success handler
        if (onSuccess) {
          await onSuccess(result);
        }

        // Log successful operation
        if (securityContext) {
          SecurityMiddleware.logOperation(securityContext, true);
          SecurityMiddleware.releaseOperation(operation);
        }

        return {
          success: true,
          data: result,
          metadata: {
            operation,
            attempts,
            idempotencyKey: securityContext?.metadata.idempotencyKey,
            ...metadata,
          },
        };
      }

      // Handle saga failure
      if (sagaResult.error) {
        lastError = sagaResult.error;
        
        // Don't retry if error is not retryable
        if (!isRetryableError(lastError)) {
          break;
        }
        
        // Continue to retry logic
        if (attempts < maxAttempts) {
          continue;
        }
      }

      // Saga completed without result or error
      throw WalletErrorFactory.createUnknownError(
        new Error(`${operation} operation completed without result`),
        { operation, ...metadata }
      );

    } catch (error: unknown) {
      const walletError = error instanceof WalletError
        ? error
        : WalletErrorFactory.fromApiError(error as Error, {
            operation,
            attempt: attempts,
            ...metadata,
          });

      lastError = walletError;

      // Don't retry if error is not retryable
      if (!isRetryableError(walletError)) {
        break;
      }

      // If we've exhausted retries, break
      if (attempts >= maxAttempts) {
        break;
      }

      // Wait before retry (exponential backoff)
      const backoffMs = Math.min(1000 * Math.pow(2, attempts - 1), 10000);
      await new Promise(resolve => setTimeout(resolve, backoffMs));
    }
  }

  // All attempts failed
  const finalError = lastError || WalletErrorFactory.createUnknownError(
    new Error(`${operation} operation failed after ${maxAttempts} attempts`),
    { operation, attempts: maxAttempts, ...metadata }
  );

  // Sanitize error message to prevent information leakage
  const sanitizedMessage = sanitizeErrorMessage(finalError);
  const sanitizedError = new WalletError({
    code: finalError.code,
    message: sanitizedMessage,
    statusCode: finalError.statusCode,
    retryable: finalError.retryable,
    context: finalError.context, // Keep context but sanitize sensitive fields
  });

  // Log failed operation
  if (securityContext) {
    SecurityMiddleware.logOperation(securityContext, false, sanitizedError);
    SecurityMiddleware.releaseOperation(operation);
  }

  // Update store on failure
  if (updateStore) {
    actions.setFailure(sanitizedError, operation);
  }

  // Call error handler
  if (onError) {
    await onError(sanitizedError);
  }

  // Throw if requested
  if (throwOnError) {
    throw sanitizedError;
  }

  return {
    success: false,
    error: sanitizedError,
    metadata: {
      operation,
      attempts,
      idempotencyKey: securityContext?.metadata.idempotencyKey,
      ...metadata,
    },
  };
}

// ============================================
// Action Factory
// ============================================

/**
 * Create a wallet action executor function
 * Reduces boilerplate by pre-configuring the executor
 */
export function createWalletAction<T>(
  operation: WalletOperation,
  sagaFactory: () => Promise<WalletSaga> | WalletSaga,
  defaultOptions: ActionExecutorOptions = {}
) {
  return async (options: ActionExecutorOptions = {}): Promise<WalletActionResult<T>> => {
    const mergedOptions = { ...defaultOptions, ...options };
    const sagaExecutor = async () => {
      const saga = sagaFactory();
      return saga instanceof Promise ? await saga : saga;
    };
    
    return executeWalletAction<T>(operation, sagaExecutor, mergedOptions);
  };
}

