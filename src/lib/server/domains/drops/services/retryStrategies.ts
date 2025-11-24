/**
 * Retry Strategies
 * Industry-standard retry strategies with jitter
 * Implements AWS SDK, Google Cloud, and Netflix best practices
 */

export type JitterType = 'full' | 'equal' | 'decorrelated';

export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  useJitter?: boolean;
  jitterType?: JitterType;
}

/**
 * Calculate retry delay with exponential backoff and jitter
 * Based on AWS SDK retry strategy
 */
export function calculateRetryDelay(
  attempt: number,
  options: RetryOptions
): number {
  const { baseDelay, maxDelay, backoffMultiplier, useJitter = true, jitterType = 'full' } = options;
  
  // Calculate exponential backoff
  const exponentialDelay = baseDelay * Math.pow(backoffMultiplier, attempt - 1);
  const cappedDelay = Math.min(exponentialDelay, maxDelay);
  
  if (!useJitter) {
    return cappedDelay;
  }
  
  // Apply jitter based on type
  switch (jitterType) {
    case 'full': {
      // Full Jitter: Random between 0 and exponential delay
      // Best for distributed systems to avoid thundering herd
      return Math.floor(Math.random() * cappedDelay);
    }
    case 'equal': {
      // Equal Jitter: Random between exponential/2 and exponential
      // Better average wait time than full jitter
      const halfDelay = cappedDelay / 2;
      return Math.floor(halfDelay + Math.random() * halfDelay);
    }
    case 'decorrelated': {
      // Decorrelated Jitter: Random between base delay and last delay * 3
      // Best for services that need time to recover
      if (attempt === 1) {
        return Math.floor(Math.random() * cappedDelay);
      }
      const lastDelay = baseDelay * Math.pow(backoffMultiplier, attempt - 2);
      const decorrelatedDelay = Math.min(lastDelay * 3, maxDelay);
      const minDelay = Math.min(lastDelay, decorrelatedDelay);
      return Math.floor(minDelay + Math.random() * (decorrelatedDelay - minDelay));
    }
    default:
      return cappedDelay;
  }
}

/**
 * Check if error is retryable
 * Implements standard retryable error classification
 */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  
  const errorMessage = error.message.toLowerCase();
  const errorName = error.name.toLowerCase();
  
  // Network errors (retryable)
  const networkErrors = [
    'timeout',
    'econnreset',
    'enotfound',
    'econnrefused',
    'etimedout',
    'network',
    'connection',
  ];
  
  // Rate limiting (retryable)
  const rateLimitErrors = [
    'rate limit',
    'too many requests',
    '429',
    'quota',
    'throttle',
  ];
  
  // Server errors (retryable)
  const serverErrors = [
    '500',
    '502',
    '503',
    '504',
    'internal server',
    'service unavailable',
    'bad gateway',
    'gateway timeout',
  ];
  
  // Non-retryable errors
  const nonRetryableErrors = [
    '400',
    '401',
    '403',
    '404',
    'bad request',
    'unauthorized',
    'forbidden',
    'not found',
    'validation',
  ];
  
  // Check for non-retryable errors first
  if (nonRetryableErrors.some(pattern => errorMessage.includes(pattern) || errorName.includes(pattern))) {
    return false;
  }
  
  // Check for retryable errors
  return (
    networkErrors.some(pattern => errorMessage.includes(pattern) || errorName.includes(pattern)) ||
    rateLimitErrors.some(pattern => errorMessage.includes(pattern) || errorName.includes(pattern)) ||
    serverErrors.some(pattern => errorMessage.includes(pattern) || errorName.includes(pattern))
  );
}

/**
 * Execute operation with retry strategy
 */
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  let lastError: Error | unknown;
  
  for (let attempt = 1; attempt <= options.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry on last attempt
      if (attempt === options.maxRetries) {
        break;
      }
      
      // Check if error is retryable
      if (!isRetryableError(error)) {
        throw error;
      }
      
      // Calculate delay with jitter
      const delay = calculateRetryDelay(attempt, options);
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}
