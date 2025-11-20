/**
 * TypeScript types for CORS configuration
 */

/**
 * CORS origin configuration type
 */
export type CorsOrigin = string | string[] | '*';

/**
 * CORS configuration interface
 */
export interface CorsConfig {
  origin: CorsOrigin;
  credentials: boolean;
  methods: readonly string[];
  allowedHeaders: readonly string[];
  exposedHeaders: readonly string[];
  maxAge: number;
  optionsSuccessStatus: number;
}

/**
 * CORS validation result
 */
export interface CorsValidationResult {
  valid: boolean;
  error?: string;
  normalized?: CorsOrigin;
}

/**
 * CORS origin validation callback
 */
export type CorsOriginCallback = (
  err: Error | null,
  allow?: boolean
) => void;

/**
 * CORS origin validator function
 */
export type CorsOriginValidator = (
  origin: string | undefined,
  callback: CorsOriginCallback
) => void;

/**
 * CORS metrics for monitoring
 */
export interface CorsMetrics {
  totalRequests: number;
  allowedRequests: number;
  rejectedRequests: number;
  rejectedOrigins: Map<string, number>;
  lastRejectedOrigin?: {
    origin: string;
    timestamp: Date;
  };
}

