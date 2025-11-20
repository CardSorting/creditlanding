import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from '../../infrastructure/config';
import logger from '../utils/logger';

/**
 * Validates if an origin is allowed based on the configured CORS origins
 */
function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: string | string[]
): boolean {
  if (!origin) {
    return false;
  }

  // If wildcard is allowed (development only)
  if (allowedOrigins === '*') {
    return true;
  }

  // If single origin
  if (typeof allowedOrigins === 'string') {
    return origin === allowedOrigins;
  }

  // If array of origins
  return allowedOrigins.includes(origin);
}

/**
 * Normalizes origin by removing trailing slashes and ensuring protocol
 */
function normalizeOrigin(origin: string): string {
  return origin.replace(/\/+$/, '');
}

/**
 * Creates a CORS origin validation function
 */
function createOriginValidator(allowedOrigins: string | string[]) {
  return (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      // In production, be more strict - only allow no-origin for specific cases
      if (config.nodeEnv === 'production' && config.cors.credentials) {
        callback(null, false);
        return;
      }
      callback(null, true);
      return;
    }

    const normalizedOrigin = normalizeOrigin(origin);
    const isAllowed = isOriginAllowed(normalizedOrigin, allowedOrigins);

    // Log rejected origins for security monitoring (in production)
    if (!isAllowed && config.nodeEnv === 'production') {
      logger.warn('CORS request rejected', {
        origin: normalizedOrigin,
        allowedOrigins: Array.isArray(allowedOrigins) ? allowedOrigins : [allowedOrigins],
        path: 'CORS',
      });
    }

    // Log allowed origins in development for debugging
    if (isAllowed && config.nodeEnv === 'development') {
      logger.debug('CORS request allowed', {
        origin: normalizedOrigin,
      });
    }

    callback(null, isAllowed);
  };
}

/**
 * Normalizes allowed origins configuration
 */
function normalizeAllowedOrigins(origins: string | string[]): string | string[] {
  if (origins === '*') {
    return '*';
  }

  if (typeof origins === 'string') {
    return normalizeOrigin(origins);
  }

  return origins.map(normalizeOrigin);
}

/**
 * Validates CORS configuration for security
 */
function validateCorsConfig(): void {
  const { origin, credentials } = config.cors;

  // Security check: Don't allow wildcard with credentials in production
  if (config.nodeEnv === 'production' && origin === '*' && credentials) {
    logger.warn(
      'CORS Security Warning: Wildcard origin with credentials enabled is insecure. ' +
      'Please specify allowed origins explicitly.'
    );
  }

  // Warn if no origins specified in production
  if (config.nodeEnv === 'production' && origin === '*') {
    logger.warn(
      'CORS Security Warning: Wildcard origin is allowed. ' +
      'Consider specifying allowed origins for better security.'
    );
  }
}

/**
 * Enhanced CORS middleware with better validation and logging
 */
export function setupCors() {
  // Validate configuration on startup
  validateCorsConfig();

  const normalizedOrigins = normalizeAllowedOrigins(config.cors.origin);

  // Log CORS configuration on startup
  logger.info('CORS configuration', {
    environment: config.nodeEnv,
    origins: normalizedOrigins === '*' ? '*' : Array.isArray(normalizedOrigins) ? normalizedOrigins : [normalizedOrigins],
    credentials: config.cors.credentials,
    maxAge: 86400, // 24 hours
  });

  return cors({
    origin: createOriginValidator(normalizedOrigins),
    credentials: config.cors.credentials,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-API-Version',
      'X-Client-Version',
      'X-Client-Name',
      'x-user-id',
      'x-user-role',
      'x-user-email',
      'Idempotency-Key',
    ],
    exposedHeaders: [
      'X-Request-ID',
      'X-API-Version',
      'X-RateLimit-Limit',
      'X-RateLimit-Remaining',
      'X-RateLimit-Reset',
    ],
    maxAge: 86400, // Cache preflight requests for 24 hours
    optionsSuccessStatus: 200, // Some legacy browsers (IE11) choke on 204
  });
}

/**
 * CORS error handler middleware
 * Handles CORS-related errors and provides better error messages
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
    });

    res.status(403).json({
      success: false,
      error: 'CORS_ERROR',
      message: 'Cross-origin request blocked. Please check your CORS configuration.',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  next(err);
}

