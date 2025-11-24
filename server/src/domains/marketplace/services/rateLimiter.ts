/**
 * Advanced Rate Limiter Service
 * 
 * Multi-tier rate limiting system with in-memory storage.
 * Supports per-user, per-IP, per-endpoint, and distributed rate limiting.
 */

import logger from '../../../shared/utils/logger';

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyPrefix?: string;
}

/**
 * Rate limit result
 */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: Date;
  limit: number;
}

/**
 * Rate limit entry
 */
interface RateLimitEntry {
  count: number;
  resetTime: Date;
  firstRequest: Date;
}

/**
 * Advanced Rate Limiter
 * In-memory multi-tier rate limiting
 */
export class AdvancedRateLimiter {
  // In-memory storage for rate limits
  private static rateLimitStore = new Map<string, RateLimitEntry>();
  
  // Cleanup interval for expired entries
  private static cleanupInterval: NodeJS.Timeout | null = null;

  /**
   * Initialize rate limiter (start cleanup interval)
   */
  static initialize(): void {
    if (this.cleanupInterval) {
      return;
    }

    // Cleanup expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredEntries();
    }, 5 * 60 * 1000);

    logger.info('Advanced rate limiter initialized');
  }

  /**
   * Check rate limit for a key
   */
  static checkRateLimit(
    key: string,
    config: RateLimitConfig
  ): RateLimitResult {
    const fullKey = config.keyPrefix ? `${config.keyPrefix}:${key}` : key;
    const now = new Date();
    
    let entry = this.rateLimitStore.get(fullKey);
    
    // Create new entry if doesn't exist or expired
    if (!entry || now >= entry.resetTime) {
      entry = {
        count: 0,
        resetTime: new Date(now.getTime() + config.windowMs),
        firstRequest: now,
      };
      this.rateLimitStore.set(fullKey, entry);
    }
    
    // Increment count
    entry.count++;
    
    const allowed = entry.count <= config.maxRequests;
    const remaining = Math.max(0, config.maxRequests - entry.count);
    
    return {
      allowed,
      remaining,
      resetTime: entry.resetTime,
      limit: config.maxRequests,
    };
  }

  /**
   * Check per-user rate limit
   */
  static checkUserRateLimit(
    userId: string,
    operation: string,
    config: RateLimitConfig
  ): RateLimitResult {
    const key = `user:${userId}:${operation}`;
    return this.checkRateLimit(key, {
      ...config,
      keyPrefix: 'user',
    });
  }

  /**
   * Check per-IP rate limit
   */
  static checkIPRateLimit(
    ipAddress: string,
    endpoint: string,
    config: RateLimitConfig
  ): RateLimitResult {
    const key = `${ipAddress}:${endpoint}`;
    return this.checkRateLimit(key, {
      ...config,
      keyPrefix: 'ip',
    });
  }

  /**
   * Check per-endpoint rate limit
   */
  static checkEndpointRateLimit(
    endpoint: string,
    config: RateLimitConfig
  ): RateLimitResult {
    return this.checkRateLimit(endpoint, {
      ...config,
      keyPrefix: 'endpoint',
    });
  }

  /**
   * Check multi-tier rate limit (user + IP + endpoint)
   */
  static checkMultiTierRateLimit(
    userId: string,
    ipAddress: string,
    endpoint: string,
    operation: string,
    configs: {
      user?: RateLimitConfig;
      ip?: RateLimitConfig;
      endpoint?: RateLimitConfig;
    }
  ): {
    allowed: boolean;
    results: {
      user?: RateLimitResult;
      ip?: RateLimitResult;
      endpoint?: RateLimitResult;
    };
  } {
    const results: any = {};
    let allowed = true;

    // Check user limit
    if (configs.user) {
      results.user = this.checkUserRateLimit(userId, operation, configs.user);
      if (!results.user.allowed) {
        allowed = false;
      }
    }

    // Check IP limit
    if (configs.ip) {
      results.ip = this.checkIPRateLimit(ipAddress, endpoint, configs.ip);
      if (!results.ip.allowed) {
        allowed = false;
      }
    }

    // Check endpoint limit
    if (configs.endpoint) {
      results.endpoint = this.checkEndpointRateLimit(endpoint, configs.endpoint);
      if (!results.endpoint.allowed) {
        allowed = false;
      }
    }

    return { allowed, results };
  }

  /**
   * Reset rate limit for a key
   */
  static resetRateLimit(key: string, keyPrefix?: string): void {
    const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;
    this.rateLimitStore.delete(fullKey);
  }

  /**
   * Get rate limit status
   */
  static getRateLimitStatus(key: string, keyPrefix?: string): RateLimitEntry | null {
    const fullKey = keyPrefix ? `${keyPrefix}:${key}` : key;
    return this.rateLimitStore.get(fullKey) || null;
  }

  /**
   * Cleanup expired entries
   */
  private static cleanupExpiredEntries(): void {
    const now = new Date();
    let cleaned = 0;

    for (const [key, entry] of this.rateLimitStore.entries()) {
      if (now >= entry.resetTime) {
        this.rateLimitStore.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug('Rate limit cleanup completed', {
        cleaned,
        remaining: this.rateLimitStore.size,
      });
    }
  }

  /**
   * Get statistics
   */
  static getStats(): {
    totalEntries: number;
    memoryUsage: number;
  } {
    return {
      totalEntries: this.rateLimitStore.size,
      memoryUsage: this.estimateMemoryUsage(),
    };
  }

  /**
   * Estimate memory usage
   */
  private static estimateMemoryUsage(): number {
    // Rough estimate: each entry ~200 bytes
    return this.rateLimitStore.size * 200;
  }
}

// Initialize on module load
AdvancedRateLimiter.initialize();

