/**
 * Circuit Breaker Pattern Implementation
 * 
 * Prevents cascading failures by breaking the circuit when failures exceed threshold.
 * Provides fallback mechanisms and automatic recovery.
 */

import logger from '../../../shared/utils/logger';

/**
 * Circuit breaker state
 */
export enum CircuitState {
  CLOSED = 'closed', // Normal operation
  OPEN = 'open', // Circuit is open, requests fail fast
  HALF_OPEN = 'half_open', // Testing if service recovered
}

/**
 * Circuit breaker configuration
 */
export interface CircuitBreakerConfig {
  failureThreshold: number; // Number of failures before opening
  successThreshold: number; // Number of successes to close from half-open
  timeout: number; // Time in ms before attempting recovery
  resetTimeout: number; // Time in ms before resetting failure count
}

/**
 * Circuit breaker statistics
 */
export interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailureTime?: Date;
  lastSuccessTime?: Date;
  totalRequests: number;
  totalFailures: number;
}

/**
 * Circuit Breaker
 */
export class CircuitBreaker<T = any> {
  private state: CircuitState = CircuitState.CLOSED;
  private failures = 0;
  private successes = 0;
  private lastFailureTime?: Date;
  private lastSuccessTime?: Date;
  private totalRequests = 0;
  private totalFailures = 0;
  private resetTimer?: NodeJS.Timeout;

  constructor(
    private readonly name: string,
    private readonly config: CircuitBreakerConfig,
    private readonly fallback?: () => Promise<T> | T
  ) {}

  /**
   * Execute function with circuit breaker protection
   */
  async execute(fn: () => Promise<T>): Promise<T> {
    this.totalRequests++;

    // Check circuit state
    if (this.state === CircuitState.OPEN) {
      // Check if timeout has passed
      if (this.lastFailureTime) {
        const timeSinceFailure = Date.now() - this.lastFailureTime.getTime();
        if (timeSinceFailure >= this.config.resetTimeout) {
          this.state = CircuitState.HALF_OPEN;
          this.successes = 0;
          logger.info('Circuit breaker transitioning to half-open', {
            name: this.name,
          });
        } else {
          // Circuit is still open, use fallback or throw
          if (this.fallback) {
            logger.warn('Circuit breaker open, using fallback', {
              name: this.name,
              state: this.state,
            });
            return await Promise.resolve(this.fallback());
          }
          throw new Error(`Circuit breaker is OPEN for ${this.name}`);
        }
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handle successful execution
   */
  private onSuccess(): void {
    this.lastSuccessTime = new Date();
    this.successes++;

    if (this.state === CircuitState.HALF_OPEN) {
      if (this.successes >= this.config.successThreshold) {
        this.close();
      }
    } else if (this.state === CircuitState.CLOSED) {
      // Reset failure count on success
      this.resetFailureCount();
    }
  }

  /**
   * Handle failed execution
   */
  private onFailure(): void {
    this.totalFailures++;
    this.lastFailureTime = new Date();
    this.failures++;

    if (this.state === CircuitState.HALF_OPEN) {
      // Failed during half-open, open circuit again
      this.open();
    } else if (this.state === CircuitState.CLOSED) {
      if (this.failures >= this.config.failureThreshold) {
        this.open();
      }
    }
  }

  /**
   * Open circuit breaker
   */
  private open(): void {
    this.state = CircuitState.OPEN;
    this.successes = 0;
    
    logger.warn('Circuit breaker opened', {
      name: this.name,
      failures: this.failures,
      threshold: this.config.failureThreshold,
    });

    // Schedule reset attempt
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }

    this.resetTimer = setTimeout(() => {
      this.state = CircuitState.HALF_OPEN;
      this.successes = 0;
      logger.info('Circuit breaker attempting recovery', {
        name: this.name,
      });
    }, this.config.resetTimeout);
  }

  /**
   * Close circuit breaker
   */
  private close(): void {
    this.state = CircuitState.CLOSED;
    this.resetFailureCount();
    
    logger.info('Circuit breaker closed', {
      name: this.name,
    });
  }

  /**
   * Reset failure count
   */
  private resetFailureCount(): void {
    this.failures = 0;
  }

  /**
   * Get current statistics
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      totalRequests: this.totalRequests,
      totalFailures: this.totalFailures,
    };
  }

  /**
   * Reset circuit breaker
   */
  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.lastFailureTime = undefined;
    this.lastSuccessTime = undefined;
    
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
      this.resetTimer = undefined;
    }

    logger.info('Circuit breaker reset', {
      name: this.name,
    });
  }
}

/**
 * Circuit breaker manager
 */
export class CircuitBreakerManager {
  private static breakers = new Map<string, CircuitBreaker>();

  /**
   * Get or create circuit breaker
   */
  static getBreaker<T>(
    name: string,
    config?: Partial<CircuitBreakerConfig>,
    fallback?: () => Promise<T> | T
  ): CircuitBreaker<T> {
    if (!this.breakers.has(name)) {
      const defaultConfig: CircuitBreakerConfig = {
        failureThreshold: 5,
        successThreshold: 2,
        timeout: 60000, // 1 minute
        resetTimeout: 30000, // 30 seconds
        ...config,
      };

      this.breakers.set(
        name,
        new CircuitBreaker(name, defaultConfig, fallback)
      );
    }

    return this.breakers.get(name)! as CircuitBreaker<T>;
  }

  /**
   * Get all circuit breaker stats
   */
  static getAllStats(): Record<string, CircuitBreakerStats> {
    const stats: Record<string, CircuitBreakerStats> = {};
    
    for (const [name, breaker] of this.breakers.entries()) {
      stats[name] = breaker.getStats();
    }
    
    return stats;
  }

  /**
   * Reset all circuit breakers
   */
  static resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }
}

