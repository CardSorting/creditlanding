/**
 * Retry Policy with Exponential Backoff
 * 
 * Implements retry logic with exponential backoff for handling
 * transient failures.
 */

export interface RetryConfig {
  /** Maximum number of retry attempts */
  maxAttempts?: number;
  
  /** Initial delay in milliseconds */
  initialDelayMs?: number;
  
  /** Maximum delay in milliseconds */
  maxDelayMs?: number;
  
  /** Backoff multiplier */
  backoffMultiplier?: number;
  
  /** Function to determine if error is retryable */
  retryableErrors?: (error: Error) => boolean;
  
  /** Jitter factor (0-1) to add randomness to delays */
  jitterFactor?: number;
}

export class MaxRetriesExceededError extends Error {
  constructor(
    message: string,
    public readonly lastError: Error,
    public readonly attemptCount: number
  ) {
    super(message);
    this.name = 'MaxRetriesExceededError';
  }
}

/**
 * Retry policy implementation
 */
export class RetryPolicy {
  private config: Required<RetryConfig>;

  constructor(config: RetryConfig = {}) {
    this.config = {
      maxAttempts: config.maxAttempts ?? 3,
      initialDelayMs: config.initialDelayMs ?? 100,
      maxDelayMs: config.maxDelayMs ?? 5000,
      backoffMultiplier: config.backoffMultiplier ?? 2,
      retryableErrors: config.retryableErrors ?? (() => true),
      jitterFactor: config.jitterFactor ?? 0.1,
    };
  }

  /**
   * Execute an operation with retry logic
   */
  async execute<T>(
    operation: () => Promise<T>,
    operationName: string = 'operation'
  ): Promise<T> {
    let attempt = 0;
    let delay = this.config.initialDelayMs;
    let lastError: Error | undefined;

    while (attempt < this.config.maxAttempts) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        attempt++;

        // Check if we've exceeded max attempts
        if (attempt >= this.config.maxAttempts) {
          throw new MaxRetriesExceededError(
            `${operationName} failed after ${attempt} attempts: ${lastError.message}`,
            lastError,
            attempt
          );
        }

        // Check if error is retryable
        if (!this.config.retryableErrors(lastError)) {
          throw lastError;
        }

        // Calculate delay with exponential backoff and jitter
        const jitter = delay * this.config.jitterFactor * Math.random();
        const delayWithJitter = Math.min(
          delay + jitter,
          this.config.maxDelayMs
        );

        // Wait before retrying
        await this.sleep(delayWithJitter);

        // Calculate next delay
        delay = Math.min(
          delay * this.config.backoffMultiplier,
          this.config.maxDelayMs
        );
      }
    }

    // This should never be reached, but TypeScript needs it
    throw new MaxRetriesExceededError(
      `${operationName} failed after ${attempt} attempts`,
      lastError || new Error('Unknown error'),
      attempt
    );
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Default retry policies for common scenarios
 */
export const RetryPolicies = {
  /**
   * Retry policy for database operations
   */
  database: new RetryPolicy({
    maxAttempts: 3,
    initialDelayMs: 100,
    maxDelayMs: 2000,
    backoffMultiplier: 2,
    retryableErrors: (error: Error) => {
      // Retry on connection errors, timeouts, and deadlocks
      return (
        error.message.includes('connection') ||
        error.message.includes('timeout') ||
        error.message.includes('deadlock') ||
        error.message.includes('ECONNREFUSED')
      );
    },
  }),

  /**
   * Retry policy for network operations
   */
  network: new RetryPolicy({
    maxAttempts: 5,
    initialDelayMs: 200,
    maxDelayMs: 10000,
    backoffMultiplier: 2,
    retryableErrors: (error: Error) => {
      // Retry on network errors
      return (
        error.message.includes('network') ||
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('ETIMEDOUT')
      );
    },
  }),

  /**
   * Retry policy for transient errors
   */
  transient: new RetryPolicy({
    maxAttempts: 3,
    initialDelayMs: 500,
    maxDelayMs: 5000,
    backoffMultiplier: 2,
    retryableErrors: () => true, // Retry all errors
  }),
};

