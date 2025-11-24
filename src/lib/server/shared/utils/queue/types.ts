/**
 * Queue Types
 * Type definitions for the in-memory queue system
 * Following industry best practices and standards
 */

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  RETRYING = 'retrying',
  TIMEOUT = 'timeout',
  CANCELLED = 'cancelled',
}

export enum JobPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
}

export interface Job<T = any> {
  id: string;
  type: string;
  data: T;
  status: JobStatus;
  priority: JobPriority;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  scheduledAt?: Date; // For delayed jobs
  startedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  timeoutAt?: Date;
  error?: string;
  retryDelay?: number; // milliseconds
  timeout?: number; // Job timeout in ms
  progress?: number; // 0-100
  metadata?: Record<string, any>; // Additional metadata
  parentJobId?: string; // For job dependencies
  tags?: string[]; // For job categorization
}

export interface QueueOptions {
  concurrency?: number; // Number of concurrent jobs
  maxAttempts?: number; // Maximum retry attempts
  retryDelay?: number; // Default retry delay in ms
  retryBackoff?: boolean; // Exponential backoff
  defaultTimeout?: number; // Default job timeout in ms
  rateLimit?: {
    max: number; // Max jobs per window
    window: number; // Time window in ms
  };
  enableDeadLetterQueue?: boolean; // Enable DLQ for failed jobs
  enableMetrics?: boolean; // Enable metrics collection
  batchOptions?: BatchOptions; // Batch processing configuration
  deduplication?: JobDeduplicationOptions; // Job deduplication configuration
  circuitBreaker?: { // Circuit breaker configuration
    failureThreshold: number; // Failures before opening circuit
    resetTimeout: number; // Time before attempting to close (ms)
  };
  maxQueueSize?: number; // Backpressure: max pending jobs
}

export interface QueueProcessor<T = any> {
  process(job: Job<T>): Promise<any>; // Returns job result (if any) for completion tracking
  onProgress?(job: Job<T>, progress: number): void | Promise<void>;
  onTimeout?(job: Job<T>): void | Promise<void>;
}

export interface QueueStats {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  timeout: number;
  cancelled: number;
  total: number;
  averageProcessingTime: number; // ms
  averageWaitTime: number; // ms
  throughput: number; // jobs per minute
  errorRate: number; // percentage
}

export interface QueueMetrics {
  jobsProcessed: number;
  jobsFailed: number;
  jobsCompleted: number;
  totalProcessingTime: number;
  totalWaitTime: number;
  lastProcessedAt?: Date;
  peakConcurrency: number;
  currentConcurrency: number;
  jobsDeduplicated: number;
  jobsBatched: number;
  circuitBreakerTrips: number;
}

export interface RateLimitState {
  count: number;
  resetAt: Date;
}

export interface JobResult<T = any> {
  jobId: string;
  success: boolean;
  data?: T;
  error?: string;
  duration: number;
  completedAt: Date;
}

export interface CircuitBreakerState {
  failures: number;
  lastFailureAt?: Date;
  state: 'closed' | 'open' | 'half-open';
  nextAttemptAt?: Date;
}

export interface JobMiddleware<T = any> {
  beforeProcess?(job: Job<T>): Promise<void> | void;
  afterProcess?(job: Job<T>, result?: any, error?: Error): Promise<void> | void;
  onError?(job: Job<T>, error: Error): Promise<void> | void;
}

export interface BatchOptions {
  size: number; // Number of jobs per batch
  timeout: number; // Max wait time for batch (ms)
}

export interface JobDeduplicationOptions {
  enabled: boolean;
  ttl: number; // Time to live for deduplication key (ms)
  keyGenerator?: (job: Job<any>) => string; // Custom key generator
}

/**
 * Options for adding a job to the queue
 */
export interface JobAddOptions {
  maxAttempts?: number;
  retryDelay?: number;
  priority?: JobPriority;
  timeout?: number;
  scheduledAt?: Date;
  tags?: string[];
  metadata?: Record<string, any>;
  deduplicationKey?: string; // Custom deduplication key
}

