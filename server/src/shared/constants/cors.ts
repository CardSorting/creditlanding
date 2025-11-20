/**
 * CORS-related constants
 * Centralized configuration for Cross-Origin Resource Sharing
 */

/**
 * Allowed HTTP methods for CORS requests
 */
export const CORS_ALLOWED_METHODS = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
  'PATCH',
  'OPTIONS',
] as const;

/**
 * Standard allowed headers for CORS requests
 */
export const CORS_ALLOWED_HEADERS = [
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
] as const;

/**
 * Headers exposed to the client via CORS
 */
export const CORS_EXPOSED_HEADERS = [
  'X-Request-ID',
  'X-API-Version',
  'X-RateLimit-Limit',
  'X-RateLimit-Remaining',
  'X-RateLimit-Reset',
] as const;

/**
 * Preflight cache duration in seconds
 * 24 hours = 86400 seconds
 */
export const CORS_MAX_AGE = 86400;

/**
 * Options success status code
 * Some legacy browsers (IE11) choke on 204
 */
export const CORS_OPTIONS_SUCCESS_STATUS = 200;

/**
 * Default CORS origins for development
 */
export const CORS_DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5174',
] as const;

/**
 * Common production domains that should be allowed
 * These can be extended via environment variables
 */
export const CORS_PRODUCTION_DOMAINS = [
  'galx.ai',
  'www.galx.ai',
  'api.galx.ai',
] as const;

/**
 * CORS error codes
 */
export const CORS_ERROR_CODES = {
  ORIGIN_NOT_ALLOWED: 'CORS_ORIGIN_NOT_ALLOWED',
  CREDENTIALS_WITH_WILDCARD: 'CORS_CREDENTIALS_WITH_WILDCARD',
  INVALID_ORIGIN_FORMAT: 'CORS_INVALID_ORIGIN_FORMAT',
  MISSING_ORIGIN_CONFIG: 'CORS_MISSING_ORIGIN_CONFIG',
} as const;

/**
 * CORS validation patterns
 */
export const CORS_PATTERNS = {
  // Matches valid URL format
  URL: /^https?:\/\/.+/,
  // Matches localhost with optional port
  LOCALHOST: /^https?:\/\/localhost(:\d+)?$/,
  // Matches IP address
  IP_ADDRESS: /^https?:\/\/(\d{1,3}\.){3}\d{1,3}(:\d+)?$/,
} as const;

