/**
 * Rate Limiter Service
 * Enforces rate limits for credit operations
 * Prevents abuse and ensures fair usage
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';

export interface RateLimitConfig {
  maxOperations: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  reason?: string;
}

/**
 * Rate limiter service for credit operations
 */
export class RateLimiter {
  /**
   * Check if operation is allowed under rate limit
   */
  static async checkRateLimit(
    userId: string,
    operationType: string,
    config: RateLimitConfig,
    clientOrPool?: PoolClient
  ): Promise<RateLimitResult> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    
    if (!executor) {
      throw new Error('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const windowStart = new Date(Date.now() - config.windowMs);
      
      // Count operations in the time window
      const result = await executor.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM credit_transactions
          WHERE user_id = $1
            AND type = $2
            AND created_at >= $3
        `,
        [userId, operationType, windowStart]
      );

      const count = parseInt(result.rows[0]?.count || '0', 10);
      const remaining = Math.max(0, config.maxOperations - count);
      const allowed = count < config.maxOperations;
      
      // Calculate reset time (end of current window)
      const resetAt = new Date(Date.now() + config.windowMs);

      if (!allowed) {
        return {
          allowed: false,
          remaining: 0,
          resetAt,
          reason: `Rate limit exceeded. Maximum ${config.maxOperations} operations per ${config.windowMs / 1000} seconds allowed.`,
        };
      }

      return {
        allowed: true,
        remaining,
        resetAt,
      };
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Enforce rate limit (throws error if exceeded)
   */
  static async enforceRateLimit(
    userId: string,
    operationType: string,
    config: RateLimitConfig,
    clientOrPool?: PoolClient
  ): Promise<void> {
    const result = await this.checkRateLimit(userId, operationType, config, clientOrPool);
    
    if (!result.allowed) {
      throw new BadRequestError(
        result.reason || `Rate limit exceeded for ${operationType}`
      );
    }
  }
}

