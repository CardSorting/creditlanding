/**
 * Drops Saga Steps - Reusable Step Builders
 * 
 * Industry-standard reusable saga step builders to reduce boilerplate
 * and improve consistency across all drops operations.
 * 
 * Industry Best Practices:
 * - DRY principles (reusable step builders)
 * - Consistent patterns
 * - Type safety
 * - Clear separation of concerns
 * - Easy to test and maintain
 */

import { SagaStep } from './saga';
import { DropsErrorFactory } from './errors';
import { getDropsConfig } from './config';

// ============================================
// Step Builders
// ============================================

/**
 * Create a validation step
 */
export function createValidationStep(
  name: string,
  validator: (input: any) => Promise<boolean> | boolean,
  errorMessage: string,
  context?: Record<string, unknown>
): SagaStep {
  return {
    name,
    execute: async (input: any) => {
      const isValid = await validator(input);
      if (!isValid) {
        throw DropsErrorFactory.createUnknownError(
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
 * Create a fetch step with automatic retry
 * Uses centralized configuration for retry policies
 */
export function createFetchStep<TResult = any>(
  name: string,
  fetcher: (input: any, context: any) => Promise<TResult>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep {
  const config = getDropsConfig();
  const defaultRetry = config.getRetryConfig();
  const retry = retryConfig 
    ? { maxAttempts: retryConfig.maxAttempts ?? defaultRetry.maxAttempts, backoffMs: retryConfig.backoffMs ?? defaultRetry.baseBackoffMs }
    : { maxAttempts: defaultRetry.maxAttempts, backoffMs: defaultRetry.baseBackoffMs };

  return {
    name,
    execute: async (input: any, context: any) => {
      return await fetcher(input, context);
    },
    retry,
  };
}

/**
 * Create a cache check step
 */
export function createCacheCheckStep<TResult = any>(
  name: string,
  cacheGetter: (input: any) => Promise<TResult | null> | TResult | null
): SagaStep {
  return {
    name,
    execute: async (input: any) => {
      const cached = await cacheGetter(input);
      return cached;
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for cache
  };
}

/**
 * Create a cache set step
 */
export function createCacheSetStep(
  name: string,
  cacheSetter: (input: any, value: any) => Promise<void> | void
): SagaStep {
  return {
    name,
    execute: async (input: any, context: any) => {
      // Extract the value to cache from previous step results
      const valueToCache = input;
      await cacheSetter(input, valueToCache);
      return valueToCache;
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for cache write
  };
}

/**
 * Create a transform step (data transformation)
 */
export function createTransformStep<TInput = any, TOutput = any>(
  name: string,
  transformer: (input: TInput, context: any) => Promise<TOutput> | TOutput
): SagaStep<TInput, TOutput> {
  return {
    name,
    execute: async (input: TInput, context: any) => {
      return await transformer(input, context);
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for transforms
  };
}

/**
 * Create a combine step (combine multiple step results)
 */
export function createCombineStep<TResult = any>(
  name: string,
  combiner: (input: any, context: any) => Promise<TResult> | TResult
): SagaStep {
  return {
    name,
    execute: async (input: any, context: any) => {
      return await combiner(input, context);
    },
    retry: { maxAttempts: 1, backoffMs: 0 }, // No retry for combines
  };
}

/**
 * Create a parallel step executor (executes multiple operations in parallel)
 * Uses centralized configuration for retry policies
 */
export function createParallelStep<TResults = any>(
  name: string,
  parallelExecutors: Array<{
    name: string;
    execute: (input: any, context: any) => Promise<any>;
  }>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep {
  const config = getDropsConfig();
  const defaultRetry = config.getRetryConfig();
  const retry = retryConfig
    ? { maxAttempts: retryConfig.maxAttempts ?? defaultRetry.maxAttempts, backoffMs: retryConfig.backoffMs ?? defaultRetry.baseBackoffMs }
    : { maxAttempts: defaultRetry.maxAttempts, backoffMs: defaultRetry.baseBackoffMs };

  return {
    name,
    execute: async (input: any, context: any) => {
      const results: Record<string, any> = {};
      
      // Execute all parallel operations
      const promises = parallelExecutors.map(async (executor) => {
        const result = await executor.execute(input, context);
        return { name: executor.name, result };
      });

      const resolved = await Promise.all(promises);
      
      // Combine results into object
      resolved.forEach(({ name, result }) => {
        results[name] = result;
      });

      return results;
    },
    retry,
  };
}

/**
 * Create a conditional step (executes based on condition)
 */
export function createConditionalStep<TResult = any>(
  name: string,
  condition: (input: any, context: any) => Promise<boolean> | boolean,
  trueStep: (input: any, context: any) => Promise<TResult> | TResult,
  falseStep?: (input: any, context: any) => Promise<TResult> | TResult
): SagaStep {
  return {
    name,
    execute: async (input: any, context: any) => {
      const shouldExecute = await condition(input, context);
      
      if (shouldExecute) {
        return await trueStep(input, context);
      } else if (falseStep) {
        return await falseStep(input, context);
      }
      
      return null;
    },
    retry: { maxAttempts: 1, backoffMs: 0 },
  };
}

/**
 * Create a compensation (rollback) step
 */
export function createCompensationStep(
  name: string,
  compensator: (input: any, output: any, context: any) => Promise<void> | void
): SagaStep {
  return {
    name,
    execute: async (_input: any) => {
      // Compensation steps are only called during rollback
      // Input contains the original step's input and output
      return null;
    },
    compensate: async (input: any, output: any, context: any) => {
      await compensator(input, output, context);
    },
  };
}

// ============================================
// Common Validation Functions
// ============================================

/**
 * Validate that a required field exists
 */
export function validateRequired(field: string, value: any): boolean {
  if (value === null || value === undefined || value === '') {
    throw DropsErrorFactory.createUnknownError(
      new Error(`${field} is required`),
      { field }
    );
  }
  return true;
}

/**
 * Validate string length
 */
export function validateStringLength(
  field: string,
  value: string,
  min: number,
  max: number
): boolean {
  if (value.length < min || value.length > max) {
    throw DropsErrorFactory.createUnknownError(
      new Error(`${field} must be between ${min} and ${max} characters`),
      { field, length: value.length, min, max }
    );
  }
  return true;
}

/**
 * Validate number range
 */
export function validateNumberRange(
  field: string,
  value: number,
  min: number,
  max: number
): boolean {
  if (value < min || value > max) {
    throw DropsErrorFactory.createUnknownError(
      new Error(`${field} must be between ${min} and ${max}`),
      { field, value, min, max }
    );
  }
  return true;
}

/**
 * Validate array length
 */
export function validateArrayLength(
  field: string,
  value: any[],
  min: number,
  max?: number
): boolean {
  if (value.length < min) {
    throw DropsErrorFactory.createUnknownError(
      new Error(`${field} must have at least ${min} items`),
      { field, length: value.length, min }
    );
  }
  if (max !== undefined && value.length > max) {
    throw DropsErrorFactory.createUnknownError(
      new Error(`${field} must have at most ${max} items`),
      { field, length: value.length, max }
    );
  }
  return true;
}

