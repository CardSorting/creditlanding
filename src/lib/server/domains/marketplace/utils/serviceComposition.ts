/**
 * Service Composition Helpers
 * Utilities for composing multiple service operations
 */

import { PoolClient } from 'pg';
import { withTransaction } from './database';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface ServiceOperation<TInput, TOutput> {
  (client: PoolClient, input: TInput): Promise<TOutput>;
}

export interface CompositionResult<T> {
  result: T;
  steps: Array<{ name: string; duration: number; success: boolean; error?: Error }>;
  totalDuration: number;
}

/**
 * Compose multiple service operations in sequence
 * Each operation receives the result of the previous operation
 */
export async function composeServices<T1, T2>(
  step1: ServiceOperation<void, T1>,
  step2: ServiceOperation<T1, T2>
): Promise<CompositionResult<T2>>;
export async function composeServices<T1, T2, T3>(
  step1: ServiceOperation<void, T1>,
  step2: ServiceOperation<T1, T2>,
  step3: ServiceOperation<T2, T3>
): Promise<CompositionResult<T3>>;
export async function composeServices<T1, T2, T3, T4>(
  step1: ServiceOperation<void, T1>,
  step2: ServiceOperation<T1, T2>,
  step3: ServiceOperation<T2, T3>,
  step4: ServiceOperation<T3, T4>
): Promise<CompositionResult<T4>>;
export async function composeServices<T1, T2, T3, T4, T5>(
  step1: ServiceOperation<void, T1>,
  step2: ServiceOperation<T1, T2>,
  step3: ServiceOperation<T2, T3>,
  step4: ServiceOperation<T3, T4>,
  step5: ServiceOperation<T4, T5>
): Promise<CompositionResult<T5>>;
export async function composeServices<T1, T2>(
  step1: ServiceOperation<void, T1>,
  step2: ServiceOperation<T1, T2>,
  step3?: ServiceOperation<T2, any>,
  step4?: ServiceOperation<any, any>,
  step5?: ServiceOperation<any, any>
): Promise<CompositionResult<any>> {
  const steps: CompositionResult<any>['steps'] = [];
  const startTime = Date.now();

  return await withTransaction(async (client) => {
    try {
      // Step 1
      const step1Start = Date.now();
      const result1 = await step1(client, undefined as any);
      steps.push({
        name: 'step1',
        duration: Date.now() - step1Start,
        success: true,
      });

      // Step 2
      const step2Start = Date.now();
      let currentResult = await step2(client, result1);
      steps.push({
        name: 'step2',
        duration: Date.now() - step2Start,
        success: true,
      });

      // Step 3 (optional)
      if (step3) {
        const step3Start = Date.now();
        try {
          currentResult = await step3(client, currentResult);
          steps.push({
            name: 'step3',
            duration: Date.now() - step3Start,
            success: true,
          });
        } catch (error: any) {
          steps.push({
            name: 'step3',
            duration: Date.now() - step3Start,
            success: false,
            error,
          });
          throw error;
        }
      }

      // Step 4 (optional)
      if (step4) {
        const step4Start = Date.now();
        try {
          currentResult = await step4(client, currentResult);
          steps.push({
            name: 'step4',
            duration: Date.now() - step4Start,
            success: true,
          });
        } catch (error: any) {
          steps.push({
            name: 'step4',
            duration: Date.now() - step4Start,
            success: false,
            error,
          });
          throw error;
        }
      }

      // Step 5 (optional)
      if (step5) {
        const step5Start = Date.now();
        try {
          currentResult = await step5(client, currentResult);
          steps.push({
            name: 'step5',
            duration: Date.now() - step5Start,
            success: true,
          });
        } catch (error: any) {
          steps.push({
            name: 'step5',
            duration: Date.now() - step5Start,
            success: false,
            error,
          });
          throw error;
        }
      }

      return {
        result: currentResult,
        steps,
        totalDuration: Date.now() - startTime,
      };
    } catch (error: any) {
      logger.error('Service composition failed', {
        steps,
        error: error?.message,
      });
      throw error;
    }
  });
}

/**
 * Execute multiple independent operations in parallel within a transaction
 */
export async function parallelServices<T extends Record<string, any>>(
  operations: {
    [K in keyof T]: ServiceOperation<void, T[K]>;
  }
): Promise<T> {
  return await withTransaction(async (client) => {
    const entries = Object.entries(operations) as Array<[keyof T, ServiceOperation<void, any>]>;
    const results = await Promise.all(
      entries.map(([key, operation]) =>
        operation(client, undefined as any).then(result => [key, result] as const)
      )
    );

    return Object.fromEntries(results) as T;
  });
}

/**
 * Execute operations conditionally based on a condition
 */
export function conditionalService<TInput, TOutput>(
  condition: (input: TInput) => boolean | Promise<boolean>,
  ifTrue: ServiceOperation<TInput, TOutput>,
  ifFalse: ServiceOperation<TInput, TOutput>
): ServiceOperation<TInput, TOutput> {
  return async (client: PoolClient, input: TInput): Promise<TOutput> => {
    const shouldUseTrue = await condition(input);
    return shouldUseTrue
      ? await ifTrue(client, input)
      : await ifFalse(client, input);
  };
}

/**
 * Retry a service operation with exponential backoff
 */
export function retryService<TInput, TOutput>(
  operation: ServiceOperation<TInput, TOutput>,
  options: {
    maxRetries?: number;
    initialDelay?: number; // milliseconds
    maxDelay?: number; // milliseconds
    backoffMultiplier?: number;
    retryableErrors?: string[]; // Error messages to retry on
  } = {}
): ServiceOperation<TInput, TOutput> {
  const {
    maxRetries = 3,
    initialDelay = 100,
    maxDelay = 5000,
    backoffMultiplier = 2,
    retryableErrors = ['deadlock', 'timeout', 'connection'],
  } = options;

  return async (client: PoolClient, input: TInput): Promise<TOutput> => {
    let lastError: Error | null = null;
    let delay = initialDelay;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation(client, input);
      } catch (error: any) {
        lastError = error;

        // Check if error is retryable
        const errorMessage = error?.message?.toLowerCase() || '';
        const isRetryable = retryableErrors.some(msg =>
          errorMessage.includes(msg.toLowerCase())
        );

        if (!isRetryable || attempt === maxRetries) {
          throw error;
        }

        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, delay));
        delay = Math.min(delay * backoffMultiplier, maxDelay);

        logger.warn('Retrying service operation', {
          attempt: attempt + 1,
          maxRetries,
          error: error?.message,
        });
      }
    }

    throw lastError || new InternalServerError('Service operation failed after retries');
  };
}

/**
 * Cache the result of a service operation
 */
export function cachedService<TInput, TOutput>(
  operation: ServiceOperation<TInput, TOutput>,
  options: {
    cacheKey: (input: TInput) => string;
    ttl?: number; // milliseconds, 0 = no expiration
  }
): ServiceOperation<TInput, TOutput> {
  const cache = new Map<string, { result: TOutput; expiresAt: number }>();
  const { cacheKey, ttl = 0 } = options;

  return async (client: PoolClient, input: TInput): Promise<TOutput> => {
    const key = cacheKey(input);
    const cached = cache.get(key);

    if (cached) {
      if (ttl === 0 || cached.expiresAt > Date.now()) {
        return cached.result;
      }
      cache.delete(key);
    }

    const result = await operation(client, input);
    const expiresAt = ttl > 0 ? Date.now() + ttl : Number.MAX_SAFE_INTEGER;
    cache.set(key, { result, expiresAt });

    return result;
  };
}

/**
 * Timeout wrapper for service operations
 */
export function timeoutService<TInput, TOutput>(
  operation: ServiceOperation<TInput, TOutput>,
  timeoutMs: number
): ServiceOperation<TInput, TOutput> {
  return async (client: PoolClient, input: TInput): Promise<TOutput> => {
    return Promise.race([
      operation(client, input),
      new Promise<TOutput>((_, reject) =>
        setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
      ),
    ]);
  };
}

