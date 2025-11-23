/**
 * Queue Configuration
 * Centralized configuration constants and defaults
 * Single source of truth for all queue-related settings
 */

import { QueueOptions, JobDeduplicationOptions, BatchOptions } from '../types';

/**
 * Default configuration values
 * Following industry best practices from BullMQ, AWS SQS, and Google Cloud Tasks
 */
export const DEFAULT_QUEUE_CONFIG: Required<Omit<QueueOptions, 'rateLimit' | 'enableDeadLetterQueue' | 'enableMetrics' | 'batchOptions' | 'deduplication' | 'circuitBreaker' | 'maxQueueSize'>> & {
  rateLimit?: QueueOptions['rateLimit'];
  enableDeadLetterQueue: boolean;
  enableMetrics: boolean;
  batchOptions?: BatchOptions;
  deduplication?: JobDeduplicationOptions;
  circuitBreaker?: { failureThreshold: number; resetTimeout: number };
  maxQueueSize?: number;
} = {
  concurrency: 3,
  maxAttempts: 3,
  retryDelay: 5000, // 5 seconds
  retryBackoff: true,
  defaultTimeout: 300000, // 5 minutes
  enableDeadLetterQueue: true,
  enableMetrics: true,
};

/**
 * Timing constants (in milliseconds)
 */
export const TIMING = {
  /** Default cleanup interval: 1 hour */
  CLEANUP_INTERVAL: 3600000,
  /** Default metrics logging interval: 5 minutes */
  METRICS_INTERVAL: 300000,
  /** Processing check interval: 100ms */
  PROCESSING_CHECK_INTERVAL: 100,
  /** Graceful shutdown max wait: 30 seconds */
  SHUTDOWN_MAX_WAIT: 30000,
  /** Default deduplication TTL: 1 hour */
  DEDUPLICATION_TTL: 3600000,
  /** Default job cleanup max age: 1 hour */
  JOB_CLEANUP_MAX_AGE: 3600000,
} as const;

/**
 * Circuit Breaker defaults
 */
export const CIRCUIT_BREAKER_DEFAULTS = {
  failureThreshold: 5,
  resetTimeout: 60000, // 1 minute
  halfOpenMaxAttempts: 3,
} as const;

/**
 * Batch Processing defaults
 */
export const BATCH_DEFAULTS: BatchOptions = {
  size: 10,
  timeout: 5000, // 5 seconds
} as const;

/**
 * Deduplication defaults
 */
export const DEDUPLICATION_DEFAULTS: JobDeduplicationOptions = {
  enabled: false,
  ttl: TIMING.DEDUPLICATION_TTL,
} as const;

/**
 * Health check thresholds
 */
export const HEALTH_THRESHOLDS = {
  /** High error rate threshold: 50% */
  HIGH_ERROR_RATE: 50,
  /** High job count warning: 10,000 jobs */
  HIGH_JOB_COUNT: 10000,
} as const;

/**
 * Error messages
 * Centralized error messages for consistency
 */
export const ERROR_MESSAGES = {
  QUEUE_FULL: (maxSize: number, current: number) =>
    `Queue is full. Max size: ${maxSize}. Current: ${current}`,
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded. Please try again later.',
  CIRCUIT_BREAKER_OPEN: 'Circuit breaker is OPEN - service unavailable',
  NO_PROCESSOR: (type: string) => `No processor registered for job type: ${type}`,
  JOB_NOT_FOUND: (jobId: string) => `Job ${jobId} not found in dead letter queue`,
  VALIDATION_FAILED: (jobId: string) => `Job data validation failed for job ${jobId}`,
  JOB_TIMEOUT: (timeout: number) => `Job timed out after ${timeout}ms`,
} as const;

/**
 * Log event names
 * Centralized event name constants
 */
export const QUEUE_EVENTS = {
  JOB_ADDED: 'job:added',
  JOB_PROCESSING: 'job:processing',
  JOB_PROGRESS: 'job:progress',
  JOB_COMPLETED: 'job:completed',
  JOB_FAILED: 'job:failed',
  JOB_TIMEOUT: 'job:timeout',
  JOB_RETRYING: 'job:retrying',
  JOB_CANCELLED: 'job:cancelled',
  JOB_DEADLETTER: 'job:deadletter',
  QUEUE_PAUSED: 'queue:paused',
  QUEUE_RESUMED: 'queue:resumed',
} as const;

/**
 * Merge user options with defaults
 * Ensures all required options are set with sensible defaults
 */
export function mergeQueueOptions(
  userOptions?: QueueOptions
): typeof DEFAULT_QUEUE_CONFIG {
  return {
    ...DEFAULT_QUEUE_CONFIG,
    ...userOptions,
    // Ensure nested objects are properly merged
    deduplication: userOptions?.deduplication
      ? { ...DEDUPLICATION_DEFAULTS, ...userOptions.deduplication }
      : DEDUPLICATION_DEFAULTS,
    batchOptions: userOptions?.batchOptions || undefined,
    circuitBreaker: userOptions?.circuitBreaker || undefined,
  };
}

