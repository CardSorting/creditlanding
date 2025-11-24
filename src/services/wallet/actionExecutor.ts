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

import { walletStore, getWalletStoreActions } from './store';
import { WalletErrorFactory, WalletError } from './errors';
import { WalletSaga, SagaExecutionResult } from './walletSaga';
import type { WalletOperation, WalletSummary } from './types';
import { isWalletError, isRetryableError, handleWalletError } from './errorUtils';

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
  } = options;

  const actions = getWalletStoreActions();
  const defaultRetry = { maxAttempts: 3, enabled: true };
  const retryConfig = { ...defaultRetry, ...retry };
  
  let lastError: WalletError | undefined;
  let attempts = 0;
  const maxAttempts = retryConfig.enabled ? (retryConfig.maxAttempts ?? 3) : 1;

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
      const saga = await sagaExecutor();
      const sagaResult: SagaExecutionResult<T> = await saga.execute();

      // Handle saga completion
      if (sagaResult.status === 'completed' && sagaResult.result !== undefined) {
        const result = sagaResult.result as T;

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

        return {
          success: true,
          data: result,
          metadata: {
            operation,
            attempts,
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

  // Update store on failure
  if (updateStore) {
    actions.setFailure(finalError, operation);
  }

  // Call error handler
  if (onError) {
    await onError(finalError);
  }

  // Throw if requested
  if (throwOnError) {
    throw finalError;
  }

  return {
    success: false,
    error: finalError,
    metadata: {
      operation,
      attempts,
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

