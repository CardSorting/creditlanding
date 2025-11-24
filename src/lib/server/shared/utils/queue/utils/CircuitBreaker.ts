/**
 * Circuit Breaker Pattern
 * Prevents cascading failures by stopping requests when service is failing
 * Following industry-standard circuit breaker implementation
 */

import { CircuitBreakerState } from '../types';
import logger from '../../logger';

export interface CircuitBreakerOptions {
  failureThreshold: number; // Number of failures before opening
  resetTimeout: number; // Time before attempting to close (ms)
  halfOpenMaxAttempts?: number; // Max attempts in half-open state
}

export class CircuitBreaker {
  private state: CircuitBreakerState = {
    failures: 0,
    state: 'closed',
  };
  private options: Required<CircuitBreakerOptions>;
  private halfOpenAttempts: number = 0;

  constructor(options: CircuitBreakerOptions) {
    this.options = {
      failureThreshold: options.failureThreshold || 5,
      resetTimeout: options.resetTimeout || 60000, // 1 minute
      halfOpenMaxAttempts: options.halfOpenMaxAttempts || 3,
    };
  }

  /**
   * Execute function with circuit breaker protection
   */
  async execute<T>(
    fn: () => Promise<T>,
    onOpen?: () => void
  ): Promise<T> {
    if (this.state.state === 'open') {
      // Check if we should try half-open
      if (this.state.nextAttemptAt && Date.now() >= this.state.nextAttemptAt.getTime()) {
        this.state.state = 'half-open';
        this.halfOpenAttempts = 0;
        logger.info('Circuit breaker entering half-open state');
      } else {
        // Circuit is open, reject immediately
        if (onOpen) {
          onOpen();
        }
        throw new Error('Circuit breaker is OPEN - service unavailable');
      }
    }

    try {
      const result = await fn();

      // Success - reset failures if in half-open or closed
      if (this.state.state === 'half-open') {
        // Success in half-open means we can close the circuit
        this.state.state = 'closed';
        this.state.failures = 0;
        this.halfOpenAttempts = 0;
        logger.info('Circuit breaker closed after successful half-open attempt');
      } else if (this.state.state === 'closed') {
        // Reset failure count on success
        this.state.failures = 0;
      }

      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  /**
   * Record a failure
   */
  private recordFailure(): void {
    this.state.failures++;
    this.state.lastFailureAt = new Date();

    if (this.state.state === 'half-open') {
      this.halfOpenAttempts++;
      if (this.halfOpenAttempts >= this.options.halfOpenMaxAttempts) {
        // Too many failures in half-open, open again
        this.state.state = 'open';
        this.state.nextAttemptAt = new Date(Date.now() + this.options.resetTimeout);
        logger.warn('Circuit breaker opened after half-open failures', {
          attempts: this.halfOpenAttempts,
        });
      }
    } else if (this.state.failures >= this.options.failureThreshold) {
      // Too many failures, open the circuit
      this.state.state = 'open';
      this.state.nextAttemptAt = new Date(Date.now() + this.options.resetTimeout);
      logger.error('Circuit breaker opened', {
        failures: this.state.failures,
        threshold: this.options.failureThreshold,
        nextAttemptAt: this.state.nextAttemptAt,
      });
    }
  }

  /**
   * Get current state
   */
  getState(): CircuitBreakerState {
    return { ...this.state };
  }

  /**
   * Manually reset circuit breaker
   */
  reset(): void {
    this.state = {
      failures: 0,
      state: 'closed',
    };
    this.halfOpenAttempts = 0;
    logger.info('Circuit breaker manually reset');
  }

  /**
   * Check if circuit is open
   */
  isOpen(): boolean {
    return this.state.state === 'open';
  }

  /**
   * Check if circuit is half-open
   */
  isHalfOpen(): boolean {
    return this.state.state === 'half-open';
  }

  /**
   * Check if circuit is closed
   */
  isClosed(): boolean {
    return this.state.state === 'closed';
  }
}

