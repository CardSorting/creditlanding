/**
 * CORS utility functions
 * Centralized CORS validation and normalization logic
 */

import {
  CORS_PATTERNS,
  CORS_ERROR_CODES,
  CORS_PRODUCTION_DOMAINS,
} from '../constants/cors';
import type {
  CorsOrigin,
  CorsValidationResult,
  CorsOriginValidator,
  CorsOriginCallback,
} from '../types/cors';
// Note: Using console instead of logger to avoid circular dependency
// (logger imports config, config imports parseCorsOrigins, parseCorsOrigins would import logger)
// Note: Removed config import to break circular dependency - nodeEnv is passed as parameter instead

/**
 * CORS metrics for monitoring
 */
class CorsMetricsCollector {
  private metrics: import('../types/cors').CorsMetrics = {
    totalRequests: 0,
    allowedRequests: 0,
    rejectedRequests: 0,
    rejectedOrigins: new Map(),
  };

  recordRequest(allowed: boolean, origin?: string): void {
    this.metrics.totalRequests++;

    if (allowed) {
      this.metrics.allowedRequests++;
    } else {
      this.metrics.rejectedRequests++;
      if (origin) {
        const count = this.metrics.rejectedOrigins.get(origin) || 0;
        this.metrics.rejectedOrigins.set(origin, count + 1);
        this.metrics.lastRejectedOrigin = {
          origin,
          timestamp: new Date(),
        };
      }
    }
  }

  getMetrics(): import('../types/cors').CorsMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = {
      totalRequests: 0,
      allowedRequests: 0,
      rejectedRequests: 0,
      rejectedOrigins: new Map(),
    };
  }
}

export const corsMetrics = new CorsMetricsCollector();

/**
 * Normalizes an origin URL by removing trailing slashes
 */
export function normalizeOrigin(origin: string): string {
  return origin.replace(/\/+$/, '').trim();
}

/**
 * Validates if an origin URL is properly formatted
 */
export function validateOriginFormat(
  origin: string,
  nodeEnv: 'development' | 'production' | 'test' = 'development'
): CorsValidationResult {
  try {
    const url = new URL(origin);
    
    // Validate protocol
    if (!['http:', 'https:'].includes(url.protocol)) {
      return {
        valid: false,
        error: `Invalid protocol: ${url.protocol}. Only http:// and https:// are allowed.`,
      };
    }

    // Validate hostname
    if (!url.hostname || url.hostname.length === 0) {
      return {
        valid: false,
        error: 'Invalid hostname: hostname cannot be empty.',
      };
    }

    // Production security: enforce HTTPS (except localhost)
    if (
      nodeEnv === 'production' &&
      url.protocol !== 'https:' &&
      !CORS_PATTERNS.LOCALHOST.test(origin)
    ) {
      return {
        valid: false,
        error: `CORS origin must use HTTPS in production: ${origin}`,
      };
    }

    return {
      valid: true,
      normalized: normalizeOrigin(origin),
    };
  } catch (error) {
    return {
      valid: false,
      error: `Invalid URL format: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Checks if an origin matches a pattern (supports wildcard subdomains)
 */
export function matchesOriginPattern(
  origin: string,
  pattern: string
): boolean {
  // Exact match
  if (origin === pattern) {
    return true;
  }

  // Wildcard pattern matching (e.g., *.galx.ai)
  if (pattern.startsWith('*.')) {
    const domain = pattern.slice(2);
    try {
      const originUrl = new URL(origin);
      const originHostname = originUrl.hostname;
      
      // Match subdomain pattern
      return originHostname === domain || originHostname.endsWith('.' + domain);
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Checks if an origin is allowed based on the configuration
 */
export function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: CorsOrigin
): boolean {
  if (!origin) {
    return false;
  }

  const normalizedOrigin = normalizeOrigin(origin);

  // Wildcard allows all origins (development only)
  if (allowedOrigins === '*') {
    return true;
  }

  // Single origin check
  if (typeof allowedOrigins === 'string') {
    return (
      normalizedOrigin === allowedOrigins ||
      matchesOriginPattern(normalizedOrigin, allowedOrigins)
    );
  }

  // Array of origins check
  return allowedOrigins.some(
    (allowed) =>
      normalizedOrigin === allowed ||
      matchesOriginPattern(normalizedOrigin, allowed)
  );
}

/**
 * Parses and validates CORS origins from environment variable
 */
export function parseCorsOrigins(
  value: string | undefined,
  nodeEnv: 'development' | 'production' | 'test' = 'development'
): CorsOrigin {
  // Default to wildcard for development, empty array for production
  if (!value) {
    return nodeEnv === 'production' ? [] : '*';
  }

  const trimmed = value.trim();

  // Handle wildcard explicitly
  if (trimmed === '*') {
    if (nodeEnv === 'production') {
      throw new Error(
        `${CORS_ERROR_CODES.MISSING_ORIGIN_CONFIG}: CORS wildcard origin (*) is not allowed in production. ` +
        'Please specify allowed origins explicitly via CORS_ORIGIN environment variable.'
      );
    }
    return '*';
  }

  // Parse comma-separated origins
  const origins = trimmed
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const validation = validateOriginFormat(origin, nodeEnv);
      if (!validation.valid) {
        throw new Error(
          `${CORS_ERROR_CODES.INVALID_ORIGIN_FORMAT}: ${validation.error}`
        );
      }
      return validation.normalized!;
    });

  if (origins.length === 0) {
    throw new Error(
      `${CORS_ERROR_CODES.MISSING_ORIGIN_CONFIG}: CORS_ORIGIN must contain at least one valid origin`
    );
  }

  return (origins.length === 1 ? origins[0] : origins) as CorsOrigin;
}

/**
 * Validates CORS configuration for security best practices
 */
export function validateCorsConfiguration(
  origin: CorsOrigin,
  credentials: boolean,
  nodeEnv: 'development' | 'production' | 'test'
): void {
  // Security check: Don't allow wildcard with credentials
  if (origin === '*' && credentials) {
    const message =
      `${CORS_ERROR_CODES.CREDENTIALS_WITH_WILDCARD}: Wildcard origin with credentials enabled is insecure. ` +
      'Please specify allowed origins explicitly.';
    
    if (nodeEnv === 'production') {
      throw new Error(message);
    }
    console.warn('CORS Security Warning:', message);
  }

  // Warn if wildcard in production
  if (nodeEnv === 'production' && origin === '*') {
    console.warn(
      'CORS Security Warning: Wildcard origin is allowed in production. ' +
        'Consider specifying allowed origins for better security.'
    );
  }

  // Warn if no origins specified in production
  if (nodeEnv === 'production' && Array.isArray(origin) && origin.length === 0) {
    console.warn(
      'CORS Configuration Warning: No CORS origins configured in production. ' +
        'All cross-origin requests will be blocked.'
    );
  }
}

/**
 * Creates a CORS origin validator function with logging and metrics
 */
export function createCorsOriginValidator(
  allowedOrigins: CorsOrigin,
  nodeEnv: 'development' | 'production' | 'test' = 'development',
  credentials: boolean = false
): CorsOriginValidator {
  return (origin: string | undefined, callback: CorsOriginCallback) => {
    // Handle requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      // In production with credentials, be strict
      if (nodeEnv === 'production' && credentials) {
        corsMetrics.recordRequest(false);
        callback(null, false);
        return;
      }
      corsMetrics.recordRequest(true);
      callback(null, true);
      return;
    }

    const normalizedOrigin = normalizeOrigin(origin);
    const isAllowed = isOriginAllowed(normalizedOrigin, allowedOrigins);

    // Record metrics
    corsMetrics.recordRequest(isAllowed, normalizedOrigin);

    // Log rejected origins for security monitoring (production)
    // Using console.warn to avoid circular dependency with logger
    if (!isAllowed && nodeEnv === 'production') {
      console.warn('CORS request rejected', {
        origin: normalizedOrigin,
        allowedOrigins:
          allowedOrigins === '*'
            ? '*'
            : Array.isArray(allowedOrigins)
            ? allowedOrigins
            : [allowedOrigins],
      });
    }

    // Log allowed origins in development for debugging
    if (isAllowed && nodeEnv === 'development') {
      console.debug('CORS request allowed', {
        origin: normalizedOrigin,
      });
    }

    callback(null, isAllowed);
  };
}

/**
 * Gets CORS configuration summary for logging
 */
export function getCorsConfigSummary(origin: CorsOrigin): {
  type: 'wildcard' | 'single' | 'multiple';
  count: number;
  origins: string[];
} {
  if (origin === '*') {
    return {
      type: 'wildcard',
      count: 1,
      origins: ['*'],
    };
  }

  if (typeof origin === 'string') {
    return {
      type: 'single',
      count: 1,
      origins: [origin],
    };
  }

  return {
    type: 'multiple',
    count: origin.length,
    origins: origin,
  };
}

