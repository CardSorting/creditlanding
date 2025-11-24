/**
 * CORS Middleware
 * Centralized CORS configuration and middleware setup
 * 
 * Features:
 * - Environment-aware configuration
 * - Origin validation with pattern matching
 * - Security logging and metrics
 * - Preflight request optimization
 * - Comprehensive error handling
 */

import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from '../../infrastructure/config';
import logger from '../utils/logger';
import {
  CORS_ALLOWED_METHODS,
  CORS_ALLOWED_HEADERS,
  CORS_EXPOSED_HEADERS,
  CORS_MAX_AGE,
  CORS_OPTIONS_SUCCESS_STATUS,
} from '../constants/cors';
import {
  parseCorsOrigins,
  validateCorsConfiguration,
  createCorsOriginValidator,
  getCorsConfigSummary,
  corsMetrics,
} from '../utils/cors';
import type { CorsConfig } from '../types/cors';

/**
 * CORS configuration instance (cached after first initialization)
 */
let corsConfig: CorsConfig | null = null;

/**
 * Initializes and validates CORS configuration
 */
function initializeCorsConfig(): CorsConfig {
  if (corsConfig) {
    return corsConfig;
  }

  // Parse and validate origins
  let origin: import('../types/cors').CorsOrigin;
  try {
    origin = parseCorsOrigins(
      process.env.CORS_ORIGIN,
      config.nodeEnv
    );
  } catch (error) {
    // In production, fail fast on invalid CORS config
    if (config.nodeEnv === 'production') {
      throw error;
    }
    // In development/test, log warning and use wildcard
    console.warn('Invalid CORS configuration, using wildcard for development', {
      error: error instanceof Error ? error.message : String(error),
    });
    origin = '*';
  }

  // Validate configuration for security
  validateCorsConfiguration(origin, config.cors.credentials, config.nodeEnv);

  // Create configuration object
  corsConfig = {
    origin,
    credentials: config.cors.credentials,
    methods: CORS_ALLOWED_METHODS,
    allowedHeaders: CORS_ALLOWED_HEADERS,
    exposedHeaders: CORS_EXPOSED_HEADERS,
    maxAge: CORS_MAX_AGE,
    optionsSuccessStatus: CORS_OPTIONS_SUCCESS_STATUS,
  };

  // Log configuration on startup
  const summary = getCorsConfigSummary(origin);
  logger.info('CORS configuration initialized', {
    environment: config.nodeEnv,
    originType: summary.type,
    originCount: summary.count,
    origins: summary.origins,
    credentials: config.cors.credentials,
    maxAge: CORS_MAX_AGE,
    methods: CORS_ALLOWED_METHODS.length,
    allowedHeaders: CORS_ALLOWED_HEADERS.length,
    exposedHeaders: CORS_EXPOSED_HEADERS.length,
  });

  return corsConfig;
}

/**
 * Sets up CORS middleware with enhanced validation and logging
 * 
 * @returns Express CORS middleware
 */
export function setupCors() {
  const corsConfiguration = initializeCorsConfig();

  return cors({
    origin: createCorsOriginValidator(
      corsConfiguration.origin,
      config.nodeEnv,
      corsConfiguration.credentials
    ),
    credentials: corsConfiguration.credentials,
    methods: corsConfiguration.methods as string[],
    allowedHeaders: corsConfiguration.allowedHeaders as string[],
    exposedHeaders: corsConfiguration.exposedHeaders as string[],
    maxAge: corsConfiguration.maxAge,
    optionsSuccessStatus: corsConfiguration.optionsSuccessStatus,
  });
}

/**
 * CORS error handler middleware
 * Handles CORS-related errors and provides informative error messages
 */
export function corsErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err.message && err.message.includes('CORS')) {
    logger.warn('CORS error', {
      message: err.message,
      origin: req.headers.origin,
      path: req.path,
      method: req.method,
      userAgent: req.headers['user-agent'],
    });

    res.status(403).json({
      success: false,
      error: 'CORS_ERROR',
      message: 'Cross-origin request blocked. Please check your CORS configuration.',
      timestamp: new Date().toISOString(),
      ...(config.nodeEnv === 'development' && {
        details: {
          origin: req.headers.origin,
          allowedOrigins: corsConfig?.origin === '*' 
            ? '*' 
            : Array.isArray(corsConfig?.origin) 
            ? corsConfig.origin 
            : [corsConfig?.origin],
        },
      }),
    });
    return;
  }

  next(err);
}

/**
 * CORS health check endpoint handler
 * Returns current CORS configuration and metrics (development only)
 */
export function corsHealthCheck(req: Request, res: Response): void {
  if (config.nodeEnv === 'production') {
    res.status(404).json({
      success: false,
      error: 'NOT_FOUND',
      message: 'Endpoint not available in production',
    });
    return;
  }

  const metrics = corsMetrics.getMetrics();
  const summary = corsConfig ? getCorsConfigSummary(corsConfig.origin) : null;

  res.json({
    success: true,
    data: {
      configuration: corsConfig
        ? {
            originType: summary?.type,
            originCount: summary?.count,
            credentials: corsConfig.credentials,
            maxAge: corsConfig.maxAge,
          }
        : null,
      metrics: {
        totalRequests: metrics.totalRequests,
        allowedRequests: metrics.allowedRequests,
        rejectedRequests: metrics.rejectedRequests,
        rejectionRate:
          metrics.totalRequests > 0
            ? (
                (metrics.rejectedRequests / metrics.totalRequests) *
                100
              ).toFixed(2) + '%'
            : '0%',
        topRejectedOrigins: Array.from(metrics.rejectedOrigins.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([origin, count]) => ({ origin, count })),
        lastRejectedOrigin: metrics.lastRejectedOrigin,
      },
    },
  });
}

/**
 * Resets CORS metrics (useful for testing)
 */
export function resetCorsMetrics(): void {
  corsMetrics.reset();
}
