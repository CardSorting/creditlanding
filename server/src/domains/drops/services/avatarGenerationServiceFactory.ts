/**
 * Avatar Generation Service Factory
 * Centralized factory for creating avatar generation services with all patterns
 * Single source of truth for service configuration and creation
 * 
 * Principles:
 * - DRY: No code duplication
 * - Single Source of Truth: All configuration in one place
 * - Separation of Concerns: Each service handles one responsibility
 * - Factory Pattern: Creates configured services
 */

import { CircuitBreaker } from '../../../shared/utils/queue/utils/CircuitBreaker';
import { getAvatarGenerationConfig, type AvatarGenerationConfig } from './avatarGenerationConfig';
import { executeWithRetry, isRetryableError, type RetryOptions } from './retryStrategies';
import { avatarGenerationMetrics } from './avatarGenerationMetrics';
import logger from '../../../shared/utils/logger';

/**
 * Base operation interface for all avatar generation operations
 */
export interface AvatarOperation<TInput, TOutput> {
  execute(input: TInput): Promise<TOutput>;
}

/**
 * Operation context for tracking and metrics
 */
export interface OperationContext {
  listingId?: string;
  tokenNumber?: number;
  category?: string;
  operationName: string;
}

/**
 * Operation result with metadata
 */
export interface OperationResult<TOutput> {
  result: TOutput;
  duration: number;
  success: boolean;
  error?: Error;
  metadata?: Record<string, any>;
}

/**
 * Centralized service for executing operations with all patterns
 * This is the single source of truth for execution patterns
 */
export class AvatarGenerationOperationExecutor {
  private static circuitBreaker: CircuitBreaker | null = null;
  private static config: AvatarGenerationConfig | null = null;

  /**
   * Get configuration (lazy-loaded singleton)
   */
  private static getConfig(): AvatarGenerationConfig {
    if (!this.config) {
      this.config = getAvatarGenerationConfig();
    }
    return this.config;
  }

  /**
   * Get circuit breaker (lazy-loaded singleton)
   */
  private static getCircuitBreaker(): CircuitBreaker {
    if (!this.circuitBreaker) {
      const config = this.getConfig();
      this.circuitBreaker = new CircuitBreaker({
        failureThreshold: config.circuitBreakerFailureThreshold,
        resetTimeout: config.circuitBreakerResetTimeout,
        halfOpenMaxAttempts: config.circuitBreakerHalfOpenMaxAttempts,
      });

      // Track circuit breaker events for metrics
      this.setupCircuitBreakerMetrics(this.circuitBreaker);
    }
    return this.circuitBreaker;
  }

  /**
   * Setup circuit breaker metrics tracking
   */
  private static setupCircuitBreakerMetrics(circuitBreaker: CircuitBreaker): void {
    // Wrap execute to track metrics
    const originalExecute = circuitBreaker.execute.bind(circuitBreaker);
    circuitBreaker.execute = async function<T>(fn: () => Promise<T>, onOpen?: () => void): Promise<T> {
      const state = circuitBreaker.getState();
      
      if (state.state === 'open') {
        avatarGenerationMetrics.recordCircuitBreakerEvent('open');
      } else if (state.state === 'half-open') {
        avatarGenerationMetrics.recordCircuitBreakerEvent('half-open');
      }

      try {
        const result = await originalExecute(fn, onOpen);
        const newState = circuitBreaker.getState();
        
        if (state.state === 'open' && newState.state === 'closed') {
          avatarGenerationMetrics.recordCircuitBreakerEvent('close');
        }
        
        return result;
      } catch (error) {
        throw error;
      }
    };
  }

  /**
   * Get retry options from config
   */
  private static getRetryOptions(): RetryOptions {
    const config = this.getConfig();
    return {
      maxRetries: config.maxRetries,
      baseDelay: config.baseRetryDelay,
      maxDelay: config.maxRetryDelay,
      backoffMultiplier: config.retryBackoffMultiplier,
      useJitter: config.useJitter,
      jitterType: config.jitterType,
    };
  }

  /**
   * Execute an operation with all patterns applied
   * This is the single method that applies all patterns (DRY)
   */
  static async executeOperation<TInput, TOutput>(
    operation: (input: TInput) => Promise<TOutput>,
    input: TInput,
    context: OperationContext
  ): Promise<OperationResult<TOutput>> {
    const startTime = Date.now();
    const config = this.getConfig();
    
    // Wrap operation with retry
    const operationWithRetry = async (): Promise<TOutput> => {
      return await executeWithRetry(
        () => operation(input),
        this.getRetryOptions()
      );
    };

    try {
      let result: TOutput;

      // Apply circuit breaker if enabled
      if (config.circuitBreakerEnabled) {
        const circuitBreaker = this.getCircuitBreaker();
        result = await circuitBreaker.execute(operationWithRetry, () => {
          logger.warn(`Circuit breaker opened for ${context.operationName}`, context);
        });
      } else {
        result = await operationWithRetry();
      }

      // Record success metrics
      const duration = Date.now() - startTime;
      this.recordMetrics(context, duration, true);

      return {
        result,
        duration,
        success: true,
        metadata: { context },
      };

    } catch (error) {
      // Record failure metrics
      const duration = Date.now() - startTime;
      this.recordMetrics(context, duration, false, error as Error);

      // Record retry if retryable
      if (isRetryableError(error)) {
        avatarGenerationMetrics.recordRetry();
      }

      logger.error(`Operation ${context.operationName} failed`, {
        ...context,
        duration: `${duration}ms`,
        error: error instanceof Error ? error.message : String(error),
        retryable: isRetryableError(error),
      });

      return {
        result: undefined as TOutput,
        duration,
        success: false,
        error: error as Error,
        metadata: { context },
      };
    }
  }

  /**
   * Record metrics based on operation type
   */
  private static recordMetrics(
    context: OperationContext,
    duration: number,
    success: boolean,
    error?: Error
  ): void {
    // Record based on operation type
    switch (context.operationName) {
      case 'trait-application':
        avatarGenerationMetrics.recordTraitApplication(duration, success);
        avatarGenerationMetrics.recordApiCall(duration, success);
        break;
      
      case 'avatar-generation':
        // Avatar generation metrics are tracked separately in the generation flow
        break;
      
      default:
        avatarGenerationMetrics.recordApiCall(duration, success);
    }
  }

  /**
   * Create a timeout wrapper for operations
   */
  static withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number,
    operationName: string
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`${operationName} timeout after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  }
}

/**
 * Factory for creating configured operation executors
 * Provides a clean API for executing different types of operations
 */
export class AvatarGenerationServiceFactory {
  /**
   * Create a trait application operation executor
   */
  static createTraitApplicationExecutor(
    listingId?: string,
    tokenNumber?: number,
    category?: string
  ) {
    return {
      execute: async <T>(operation: () => Promise<T>): Promise<OperationResult<T>> => {
        return await AvatarGenerationOperationExecutor.executeOperation(
          async () => operation(),
          null, // No input needed for simple operations
          {
            listingId,
            tokenNumber,
            category,
            operationName: 'trait-application',
          }
        );
      },
    };
  }

  /**
   * Create an avatar generation operation executor
   */
  static createAvatarGenerationExecutor(listingId?: string, tokenNumber?: number) {
    return {
      execute: async <T>(operation: () => Promise<T>): Promise<OperationResult<T>> => {
        return await AvatarGenerationOperationExecutor.executeOperation(
          async () => operation(),
          null,
          {
            listingId,
            tokenNumber,
            operationName: 'avatar-generation',
          }
        );
      },
    };
  }
}

