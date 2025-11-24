/**
 * Drops Action Executor
 * 
 * Centralized executor for drops actions with unified error handling,
 * state management, and retry logic.
 * 
 * Industry Best Practices:
 * - Single responsibility (action execution)
 * - DRY principles (no repeated execution logic)
 * - Consistent error handling
 * - Type-safe execution
 * - Saga pattern integration
 */

import { getDropsStoreActions } from './store';
import { DropsErrorFactory, DropsError } from './errors';
import { DropsSaga, SagaExecutionResult } from './saga';
import { getDropsConfig } from './config';
import type { DropsOperation } from './types';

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
  onError?: (error: DropsError) => void | Promise<void>;
  
  /**
   * Idempotency key for safe retries
   */
  idempotencyKey?: string;
}

// ============================================
// Action Result
// ============================================

export interface DropsActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: DropsError;
  metadata?: Record<string, unknown>;
}

// ============================================
// Action Executor
// ============================================

/**
 * Execute a drops operation with unified error handling and state management
 * 
 * This is the single source of truth for action execution.
 * All drops actions should use this executor for consistency.
 */
export async function executeDropsAction<T>(
  operation: DropsOperation,
  sagaExecutor: () => Promise<DropsSaga>,
  options: ActionExecutorOptions = {}
): Promise<DropsActionResult<T>> {
  const {
    optimistic = false,
    throwOnError = false,
    metadata = {},
    retry = {},
    updateStore = true,
    onSuccess,
    onError,
  } = options;

  const actions = getDropsStoreActions();
  const config = getDropsConfig();
  const operationRetryConfig = config.getRetryConfig(operation);
  
  // Merge retry config: operation-specific > provided options > default
  const defaultRetry = { 
    maxAttempts: operationRetryConfig.maxAttempts, 
    enabled: true 
  };
  const retryConfig = { ...defaultRetry, ...retry };
  
  let lastError: DropsError | undefined;
  let attempts = 0;
  const maxAttempts = retryConfig.enabled ? (retryConfig.maxAttempts ?? operationRetryConfig.maxAttempts) : 1;

  // Set loading state
  if (updateStore) {
    actions.setLoadingOperation(operation);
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
          actions.setSuccess();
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
        if (!lastError.retryable) {
          break;
        }
        
        // Continue to retry logic
        if (attempts < maxAttempts) {
          continue;
        }
      }

      // Saga completed without result or error
      throw DropsErrorFactory.createUnknownError(
        new Error(`${operation} operation completed without result`),
        { operation, ...metadata }
      );

    } catch (error: unknown) {
      const dropsError = error instanceof DropsError
        ? error
        : DropsErrorFactory.fromApiError(error as Error, {
            operation,
            attempt: attempts,
            ...metadata,
          });

      lastError = dropsError;

      // Don't retry if error is not retryable
      if (!dropsError.retryable) {
        break;
      }

      // If we've exhausted retries, break
      if (attempts >= maxAttempts) {
        break;
      }

      // Wait before retry (exponential backoff with jitter)
      const baseBackoff = operationRetryConfig.baseBackoffMs * Math.pow(2, attempts - 1);
      const jitter = Math.random() * operationRetryConfig.jitterFactor * baseBackoff;
      const backoffMs = Math.min(baseBackoff + jitter, operationRetryConfig.maxBackoffMs);
      await new Promise(resolve => setTimeout(resolve, backoffMs));
    }
  }

  // All attempts failed
  const finalError = lastError || DropsErrorFactory.createUnknownError(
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
 * Create a drops action executor function
 * Reduces boilerplate by pre-configuring the executor
 */
export function createDropsAction<T>(
  operation: DropsOperation,
  sagaFactory: (metadata?: Record<string, unknown>) => Promise<DropsSaga> | DropsSaga,
  defaultOptions: ActionExecutorOptions = {}
) {
  return async (options: ActionExecutorOptions = {}): Promise<DropsActionResult<T>> => {
    const mergedOptions = { ...defaultOptions, ...options };
    
    // Create saga executor
    const sagaExecutor = async () => {
      const combinedMetadata = {
        ...mergedOptions.metadata,
      };
      
      const saga = sagaFactory(combinedMetadata);
      return saga instanceof Promise ? await saga : saga;
    };
    
    return executeDropsAction<T>(operation, sagaExecutor, mergedOptions);
  };
}

