/**
 * Centralized Constants
 * Single source of truth for all constant values used throughout the queue system
 * 
 * Architecture: Centralized constants module for maintainability
 * Benefits: No magic numbers, easy updates, self-documenting code
 */

/**
 * Status codes for operation results
 */
export const STATUS_CODES = {
  SUCCESS: 'SUCCESS',
  FAILURE: 'FAILURE',
  PENDING: 'PENDING',
  CANCELLED: 'CANCELLED',
  TIMEOUT: 'TIMEOUT',
} as const;

/**
 * Operation types for validation
 */
export const OPERATION_TYPES = {
  ADD_JOB: 'addJob',
  START_JOB: 'startJob',
  COMPLETE_JOB: 'completeJob',
  FAIL_JOB: 'failJob',
  TIMEOUT_JOB: 'timeoutJob',
  CANCEL_JOB: 'cancelJob',
  RETRY_JOB: 'retryJob',
  REPLAY_JOB: 'replayJob',
  PROCESS_JOBS: 'processJobs',
  PAUSE_QUEUE: 'pauseQueue',
  RESUME_QUEUE: 'resumeQueue',
} as const;

/**
 * Default values for various components
 */
export const DEFAULTS = {
  /** Default service name if not provided */
  SERVICE_NAME: 'QueueService',
  
  /** Default batch size for batch operations */
  BATCH_SIZE: 10,
  
  /** Default page size for pagination */
  PAGE_SIZE: 100,
  
  /** Default retry attempts */
  RETRY_ATTEMPTS: 3,
  
  /** Default backoff multiplier */
  BACKOFF_MULTIPLIER: 2,
  
  /** Maximum retry delay in milliseconds */
  MAX_RETRY_DELAY: 60000, // 1 minute
  
  /** Minimum retry delay in milliseconds */
  MIN_RETRY_DELAY: 1000, // 1 second
} as const;

/**
 * Validation limits
 */
export const LIMITS = {
  /** Maximum job name length */
  MAX_JOB_NAME_LENGTH: 255,
  
  /** Maximum error message length */
  MAX_ERROR_LENGTH: 1000,
  
  /** Maximum metadata size in bytes */
  MAX_METADATA_SIZE: 10000,
  
  /** Maximum tags per job */
  MAX_TAGS_COUNT: 20,
  
  /** Maximum tag length */
  MAX_TAG_LENGTH: 50,
  
  /** Maximum concurrent jobs (absolute limit) */
  MAX_CONCURRENCY: 100,
  
  /** Maximum queue size (absolute limit) */
  MAX_QUEUE_SIZE: 100000,
} as const;

/**
 * State transition validation
 */
export const ALLOWED_TRANSITIONS = {
  PENDING: ['PROCESSING', 'CANCELLED', 'FAILED'],
  PROCESSING: ['COMPLETED', 'FAILED', 'TIMEOUT', 'CANCELLED'],
  COMPLETED: [],
  FAILED: ['RETRYING', 'PENDING'],
  TIMEOUT: ['RETRYING', 'PENDING'],
  RETRYING: ['PENDING'],
  CANCELLED: [],
  DEAD_LETTER: ['PENDING'],
} as const;

/**
 * Priority weights for sorting
 */
export const PRIORITY_WEIGHTS = {
  CRITICAL: 100,
  HIGH: 75,
  NORMAL: 50,
  LOW: 25,
  VERY_LOW: 0,
} as const;

/**
 * Logging levels
 */
export const LOG_LEVELS = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
} as const;

/**
 * Metric keys
 */
export const METRIC_KEYS = {
  JOBS_PROCESSED: 'jobsProcessed',
  JOBS_COMPLETED: 'jobsCompleted',
  JOBS_FAILED: 'jobsFailed',
  JOBS_DEDUPLICATED: 'jobsDeduplicated',
  JOBS_BATCHED: 'jobsBatched',
  CIRCUIT_BREAKER_TRIPS: 'circuitBreakerTrips',
  TOTAL_PROCESSING_TIME: 'totalProcessingTime',
  TOTAL_WAIT_TIME: 'totalWaitTime',
  PEAK_CONCURRENCY: 'peakConcurrency',
  CURRENT_CONCURRENCY: 'currentConcurrency',
} as const;

/**
 * Event categories for filtering
 */
export const EVENT_CATEGORIES = {
  JOB_LIFECYCLE: 'job_lifecycle',
  QUEUE_CONTROL: 'queue_control',
  METRICS: 'metrics',
  ERROR: 'error',
} as const;

/**
 * Re-export timing constants from QueueConfig for convenience
 */
export { TIMING } from '../config/QueueConfig';

/**
 * Re-export error messages from QueueConfig for convenience
 */
export { ERROR_MESSAGES } from '../config/QueueConfig';

/**
 * Re-export health thresholds from QueueConfig for convenience
 */
export { HEALTH_THRESHOLDS } from '../config/QueueConfig';

