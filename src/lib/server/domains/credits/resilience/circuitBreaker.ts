/**
 * Circuit Breaker Pattern Implementation
 * 
 * Prevents cascading failures by detecting failures and temporarily
 * blocking requests to failing services.
 * 
 * Based on the Circuit Breaker pattern from "Release It!" by Michael Nygard
 */

export enum CircuitState {
  CLOSED = 'CLOSED',      // Normal operation - requests pass through
  OPEN = 'OPEN',          // Failing - requests are rejected immediately
  HALF_OPEN = 'HALF_OPEN' // Testing - limited requests allowed to test recovery
}

export interface CircuitBreakerConfig {
  /** Number of failures before opening circuit */
  failureThreshold?: number;
  
  /** Time in ms before attempting to reset (half-open state) */
  timeout?: number;
  
  /** Number of successful calls in half-open state to close circuit */
  halfOpenSuccessThreshold?: number;
  
  /** Time window in ms for counting failures */
  failureWindow?: number;
}

export class CircuitBreakerOpenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CircuitBreakerOpenError';
  }
}

/**
 * Circuit Breaker implementation
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private lastFailureTime?: Date;
  private lastSuccessTime?: Date;
  private nextAttemptTime?: Date;

  constructor(
    private config: CircuitBreakerConfig = {}
  ) {
    this.config = {
      failureThreshold: config.failureThreshold ?? 5,
      timeout: config.timeout ?? 60000, // 1 minute default
      halfOpenSuccessThreshold: config.halfOpenSuccessThreshold ?? 3,
      failureWindow: config.failureWindow ?? 60000, // 1 minute default
    };
  }

  /**
   * Get current state
   */
  getState(): CircuitState {
    return this.state;
  }

  /**
   * Get failure count
   */
  getFailureCount(): number {
    return this.failureCount;
  }

  /**
   * Execute an operation with circuit breaker protection
   */
  async execute<T>(
    operation: () => Promise<T>,
    operationName: string = 'operation'
  ): Promise<T> {
    // Check if circuit should transition from OPEN to HALF_OPEN
    if (this.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.transitionToHalfOpen();
      } else {
        throw new CircuitBreakerOpenError(
          `Circuit breaker is OPEN for ${operationName}. ` +
          `Next attempt allowed at ${this.nextAttemptTime?.toISOString()}`
        );
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Record a successful operation
   */
  private onSuccess(): void {
    this.lastSuccessTime = new Date();
    this.failureCount = 0; // Reset failure count on success

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      
      // If we've had enough successes, close the circuit
      if (this.successCount >= this.config.halfOpenSuccessThreshold!) {
        this.transitionToClosed();
      }
    } else if (this.state === CircuitState.CLOSED) {
      // Reset success count in closed state
      this.successCount = 0;
    }
  }

  /**
   * Record a failed operation
   */
  private onFailure(): void {
    this.lastFailureTime = new Date();
    this.successCount = 0; // Reset success count on failure

    if (this.state === CircuitState.CLOSED) {
      this.failureCount++;
      
      // Check if we should open the circuit
      if (this.failureCount >= this.config.failureThreshold!) {
        this.transitionToOpen();
      }
    } else if (this.state === CircuitState.HALF_OPEN) {
      // Any failure in half-open state immediately opens circuit
      this.transitionToOpen();
    }
  }

  /**
   * Transition to OPEN state
   */
  private transitionToOpen(): void {
    this.state = CircuitState.OPEN;
    this.nextAttemptTime = new Date(
      Date.now() + this.config.timeout!
    );
    this.successCount = 0;
  }

  /**
   * Transition to HALF_OPEN state
   */
  private transitionToHalfOpen(): void {
    this.state = CircuitState.HALF_OPEN;
    this.failureCount = 0;
    this.successCount = 0;
  }

  /**
   * Transition to CLOSED state
   */
  private transitionToClosed(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttemptTime = undefined;
  }

  /**
   * Check if circuit should attempt reset (OPEN -> HALF_OPEN)
   */
  private shouldAttemptReset(): boolean {
    if (!this.nextAttemptTime) {
      return false;
    }

    return new Date() >= this.nextAttemptTime;
  }

  /**
   * Reset circuit breaker (for testing/manual intervention)
   */
  reset(): void {
    this.transitionToClosed();
  }

  /**
   * Get circuit breaker statistics
   */
  getStats(): {
    state: CircuitState;
    failureCount: number;
    successCount: number;
    lastFailureTime?: Date;
    lastSuccessTime?: Date;
    nextAttemptTime?: Date;
  } {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      nextAttemptTime: this.nextAttemptTime,
    };
  }
}

/**
 * Circuit breaker manager for managing multiple circuit breakers
 */
export class CircuitBreakerManager {
  private breakers: Map<string, CircuitBreaker> = new Map();

  /**
   * Get or create a circuit breaker for an operation
   */
  getBreaker(
    operationName: string,
    config?: CircuitBreakerConfig
  ): CircuitBreaker {
    if (!this.breakers.has(operationName)) {
      this.breakers.set(
        operationName,
        new CircuitBreaker(config)
      );
    }

    return this.breakers.get(operationName)!;
  }

  /**
   * Get all circuit breakers
   */
  getAllBreakers(): Map<string, CircuitBreaker> {
    return new Map(this.breakers);
  }

  /**
   * Reset a specific circuit breaker
   */
  resetBreaker(operationName: string): void {
    const breaker = this.breakers.get(operationName);
    if (breaker) {
      breaker.reset();
    }
  }

  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }
}

// Singleton instance
export const circuitBreakerManager = new CircuitBreakerManager();

