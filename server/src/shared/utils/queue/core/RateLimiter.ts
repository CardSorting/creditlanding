/**
 * Rate Limiter
 * Centralized rate limiting logic
 * Single source of truth for rate limiting operations
 * 
 * Architecture: Manager pattern for centralized rate limiting
 */

import { RateLimitState } from '../types';
import { ERROR_MESSAGES } from '../config/QueueConfig';

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  max: number;
  window: number;
}

/**
 * Rate Limiter
 * Manages rate limiting with centralized state and logic
 */
export class RateLimiter {
  private state: RateLimitState | null = null;

  /**
   * Check if request is within rate limit
   */
  checkRateLimit(config: RateLimitConfig): boolean {
    const now = new Date();
    
    // Reset if window expired or not initialized
    if (!this.state || now > this.state.resetAt) {
      this.state = {
        count: 0,
        resetAt: new Date(now.getTime() + config.window),
      };
    }

    // Check if limit exceeded
    if (this.state.count >= config.max) {
      return false;
    }

    // Increment counter
    this.state.count++;
    return true;
  }

  /**
   * Get current rate limit state
   */
  getState(): RateLimitState | null {
    return this.state;
  }

  /**
   * Reset rate limit state
   */
  reset(): void {
    this.state = null;
  }

  /**
   * Get remaining requests in current window
   */
  getRemaining(config: RateLimitConfig): number {
    if (!this.state) {
      return config.max;
    }

    const now = new Date();
    if (now > this.state.resetAt) {
      return config.max;
    }

    return Math.max(0, config.max - this.state.count);
  }

  /**
   * Get time until rate limit resets
   */
  getResetTime(): Date | null {
    return this.state?.resetAt || null;
  }
}

