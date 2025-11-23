/**
 * In-Memory Queue
 * Production-ready in-memory queue implementation
 * Following industry best practices: priority, timeouts, rate limiting, DLQ, metrics
 * 
 * Architecture:
 * - Centralized configuration (QueueConfig)
 * - Utility functions for common operations (JobFactory, MetricsCalculator, etc.)
 * - Single source of truth for defaults and constants
 */

import { EventEmitter } from 'events';
import logger from '../logger';
import {
  Job,
  JobStatus,
  JobPriority,
  QueueOptions,
  QueueProcessor,
  QueueStats,
  QueueMetrics,
  RateLimitState,
  JobResult,
  JobMiddleware,
  JobAddOptions,
} from './types';
import { CircuitBreaker } from './utils/CircuitBreaker';
import { JobMiddlewareChain } from './middleware/JobMiddleware';
import {
  mergeQueueOptions,
  DEFAULT_QUEUE_CONFIG,
  TIMING,
  ERROR_MESSAGES,
  QUEUE_EVENTS,
  HEALTH_THRESHOLDS,
  DEDUPLICATION_DEFAULTS,
} from './config/QueueConfig';
import {
  createJob,
  resetJobForReplay,
  calculateJobDuration,
  calculateWaitTime,
} from './utils/JobFactory';
import {
  canProcessJob,
  isScheduledForFuture,
  canRetryJob,
} from './utils/JobValidator';
import {
  calculateStats,
  updateMetricsOnCompletion,
  updateMetricsOnFailure,
  updateConcurrencyMetrics,
  createEmptyMetrics,
} from './utils/MetricsCalculator';

/**
 * Processing job state
 */
interface ProcessingJobState {
  job: Job<any>;
  timeoutId?: NodeJS.Timeout;
}

/**
 * Batch queue state
 */
interface BatchQueueState {
  jobs: Job<any>[];
  timeoutId?: NodeJS.Timeout;
}

/**
 * Deduplication cache entry
 */
interface DeduplicationEntry {
  jobId: string;
  expiresAt: Date;
}

export class InMemoryQueue<T = any> extends EventEmitter {
  // Core state
  private jobs: Map<string, Job<T>> = new Map();
  private pendingJobs: Job<T>[] = [];
  private processingJobs: Map<string, ProcessingJobState> = new Map();
  private deadLetterQueue: Job<T>[] = [];
  private processors: Map<string, QueueProcessor<T>> = new Map();
  private jobResults: Map<string, JobResult<T>> = new Map();
  private deduplicationCache: Map<string, DeduplicationEntry> = new Map();
  private middlewareChains: Map<string, JobMiddlewareChain<T>> = new Map();
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();
  private batchQueues: Map<string, BatchQueueState> = new Map();

  // Configuration (merged with defaults)
  private options: ReturnType<typeof mergeQueueOptions>;

  // Processing state
  private isProcessing: boolean = false;
  private processingInterval: NodeJS.Timeout | null = null;
  private rateLimitState: RateLimitState | null = null;
  private isPaused: boolean = false;

  // Metrics
  private metrics: QueueMetrics = createEmptyMetrics();

  constructor(options: QueueOptions = {}) {
    super();
    this.options = mergeQueueOptions(options);
  }

  /**
   * Add a job to the queue with priority support, deduplication, and backpressure
   */
  async add(
    type: string,
    data: T,
    options?: JobAddOptions
  ): Promise<string> {
    // Backpressure check
    if (this.options.maxQueueSize && this.pendingJobs.length >= this.options.maxQueueSize) {
      throw new Error(ERROR_MESSAGES.QUEUE_FULL(this.options.maxQueueSize, this.pendingJobs.length));
    }

    // Rate limiting check
    if (this.options.rateLimit && !this.checkRateLimit()) {
      throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
    }

    // Deduplication check
    const jobId = await this.handleDeduplication(type, data, options);
    if (jobId) {
      return jobId; // Return existing job ID
    }

    // Create new job
    const newJobId = this.createAndEnqueueJob(type, data, options);

    // Emit event and start processing
    this.emit(QUEUE_EVENTS.JOB_ADDED, this.jobs.get(newJobId)!);
    this.startProcessing();

    return newJobId;
  }

  /**
   * Handle deduplication logic
   * Returns existing job ID if duplicate found, null otherwise
   */
  private async handleDeduplication(
    type: string,
    data: T,
    options?: JobAddOptions
  ): Promise<string | null> {
    if (!this.options.deduplication?.enabled) {
      return null;
    }

    const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
    const existing = this.deduplicationCache.get(dedupKey);

    if (existing) {
      if (existing.expiresAt > new Date()) {
        // Job already exists and hasn't expired
        if (this.options.enableMetrics) {
          this.metrics.jobsDeduplicated++;
        }
        logger.info('Job deduplicated', {
          existingJobId: existing.jobId,
          type,
          dedupKey,
        });
        return existing.jobId;
      } else {
        // Expired, remove it
        this.deduplicationCache.delete(dedupKey);
      }
    }

    return null;
  }

  /**
   * Create and enqueue a new job
   */
  private createAndEnqueueJob(
    type: string,
    data: T,
    options?: JobAddOptions
  ): string {
    const job = createJob(type, data, options, this.options);
    this.jobs.set(job.id, job);

    // Store deduplication key if enabled
    if (this.options.deduplication?.enabled) {
      const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
      this.deduplicationCache.set(dedupKey, {
        jobId: job.id,
        expiresAt: new Date(Date.now() + (this.options.deduplication?.ttl || TIMING.DEDUPLICATION_TTL)),
      });
    }

    // Enqueue job
    if (this.options.batchOptions) {
      this.addToBatch(type, job);
    } else {
      this.insertJobByPriority(job);
    }

    // Update metrics
    if (this.options.enableMetrics) {
      this.metrics.jobsProcessed++;
    }

    logger.info('Job added to queue', {
      jobId: job.id,
      type,
      priority: JobPriority[job.priority],
      queueSize: this.pendingJobs.length,
      scheduledAt: job.scheduledAt,
    });

    return job.id;
  }

  /**
   * Generate deduplication key
   */
  private generateDeduplicationKey(type: string, data: T): string {
    if (this.options.deduplication?.keyGenerator) {
      // Create a temporary job for key generation
      const tempJob = createJob(type, data, undefined, this.options);
      return this.options.deduplication.keyGenerator(tempJob);
    }
    // Default: hash type + JSON stringified data
    return `${type}:${JSON.stringify(data)}`;
  }

  /**
   * Add job to batch queue
   */
  private addToBatch(type: string, job: Job<T>): void {
    if (!this.options.batchOptions) return;

    let batchQueue = this.batchQueues.get(type);
    if (!batchQueue) {
      batchQueue = { jobs: [] };
      this.batchQueues.set(type, batchQueue);
    }

    batchQueue.jobs.push(job);

    // If batch is full, process it immediately
    if (batchQueue.jobs.length >= this.options.batchOptions.size) {
      this.processBatch(type);
    } else {
      // Set timeout to process batch even if not full
      if (!batchQueue.timeoutId) {
        batchQueue.timeoutId = setTimeout(() => {
          this.processBatch(type);
        }, this.options.batchOptions.timeout);
      }
    }
  }

  /**
   * Process a batch of jobs
   */
  private processBatch(type: string): void {
    const batchQueue = this.batchQueues.get(type);
    if (!batchQueue || batchQueue.jobs.length === 0) return;

    if (batchQueue.timeoutId) {
      clearTimeout(batchQueue.timeoutId);
      batchQueue.timeoutId = undefined;
    }

    const jobs = batchQueue.jobs.splice(0, this.options.batchOptions!.size);

    if (this.options.enableMetrics) {
      this.metrics.jobsBatched += jobs.length;
    }

    // Add all jobs to priority queue
    for (const job of jobs) {
      this.insertJobByPriority(job);
    }

    this.batchQueues.delete(type);
    logger.info('Batch processed', { type, count: jobs.length });
  }

  /**
   * Insert job into priority queue (maintains sorted order)
   */
  private insertJobByPriority(job: Job<T>): void {
    if (isScheduledForFuture(job)) {
      // Schedule check for this time
      const delay = job.scheduledAt!.getTime() - Date.now();
      setTimeout(() => {
        if (job.status === JobStatus.PENDING) {
          this.pendingJobs.push(job);
          this.sortPendingJobs();
          this.startProcessing();
        }
      }, delay);
      return;
    }

    this.pendingJobs.push(job);
    this.sortPendingJobs();
  }

  /**
   * Sort pending jobs by priority (descending) and creation time (ascending)
   */
  private sortPendingJobs(): void {
    this.pendingJobs.sort((a, b) => {
      // First by priority (higher first)
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // Then by creation time (older first)
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
  }

  /**
   * Register a processor for a job type with optional middleware
   */
  process(type: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void {
    this.processors.set(type, processor);

    // Initialize middleware chain
    if (middleware && middleware.length > 0) {
      const chain = new JobMiddlewareChain<T>();
      for (const mw of middleware) {
        chain.use(mw);
      }
      this.middlewareChains.set(type, chain);
    }

    // Initialize circuit breaker if configured
    if (this.options.circuitBreaker) {
      this.circuitBreakers.set(type, new CircuitBreaker({
        failureThreshold: this.options.circuitBreaker.failureThreshold,
        resetTimeout: this.options.circuitBreaker.resetTimeout,
      }));
    }

    logger.info('Processor registered for job type', {
      type,
      hasMiddleware: middleware && middleware.length > 0,
      hasCircuitBreaker: !!this.options.circuitBreaker,
    });
    this.startProcessing();
  }

  /**
   * Pause queue processing
   */
  pause(): void {
    this.isPaused = true;
    logger.info('Queue processing paused');
    this.emit(QUEUE_EVENTS.QUEUE_PAUSED);
  }

  /**
   * Resume queue processing
   */
  resume(): void {
    this.isPaused = false;
    logger.info('Queue processing resumed');
    this.emit(QUEUE_EVENTS.QUEUE_RESUMED);
    this.startProcessing();
  }

  /**
   * Get job result
   */
  getJobResult(jobId: string): JobResult<T> | undefined {
    return this.jobResults.get(jobId);
  }

  /**
   * Replay a failed job from DLQ
   */
  async replayJob(jobId: string): Promise<string> {
    const job = this.deadLetterQueue.find(j => j.id === jobId);
    if (!job) {
      throw new Error(ERROR_MESSAGES.JOB_NOT_FOUND(jobId));
    }

    // Reset job state
    resetJobForReplay(job);

    // Remove from DLQ
    const index = this.deadLetterQueue.indexOf(job);
    this.deadLetterQueue.splice(index, 1);

    // Add back to queue
    this.insertJobByPriority(job);
    this.startProcessing();

    logger.info('Job replayed from DLQ', { jobId });
    return jobId;
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): Job<T> | undefined {
    return this.jobs.get(jobId);
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): JobStatus | null {
    const job = this.jobs.get(jobId);
    return job?.status || null;
  }

  /**
   * Update job progress
   */
  updateProgress(jobId: string, progress: number): void {
    const job = this.jobs.get(jobId);
    if (job && job.status === JobStatus.PROCESSING) {
      job.progress = Math.max(0, Math.min(100, progress));
      this.emit(QUEUE_EVENTS.JOB_PROGRESS, job);
    }
  }

  /**
   * Cancel a job
   */
  async cancel(jobId: string): Promise<boolean> {
    const job = this.jobs.get(jobId);
    if (!job) return false;

    if (job.status === JobStatus.PROCESSING) {
      // Cancel timeout if exists
      const processing = this.processingJobs.get(jobId);
      if (processing?.timeoutId) {
        clearTimeout(processing.timeoutId);
      }
      this.processingJobs.delete(jobId);
    } else if (job.status === JobStatus.PENDING) {
      // Remove from pending queue
      const index = this.pendingJobs.findIndex(j => j.id === jobId);
      if (index !== -1) {
        this.pendingJobs.splice(index, 1);
      }
    }

    job.status = JobStatus.CANCELLED;
    this.emit(QUEUE_EVENTS.JOB_CANCELLED, job);
    return true;
  }

  /**
   * Get queue statistics with enhanced metrics
   */
  getStats(): QueueStats {
    return calculateStats(Array.from(this.jobs.values()));
  }

  /**
   * Get detailed metrics
   */
  getMetrics(): QueueMetrics {
    return {
      ...this.metrics,
      currentConcurrency: this.processingJobs.size,
    };
  }

  /**
   * Get dead letter queue
   */
  getDeadLetterQueue(): Job<T>[] {
    return [...this.deadLetterQueue];
  }

  /**
   * Check rate limit
   */
  private checkRateLimit(): boolean {
    if (!this.options.rateLimit) return true;

    const now = new Date();
    if (!this.rateLimitState || now > this.rateLimitState.resetAt) {
      this.rateLimitState = {
        count: 0,
        resetAt: new Date(now.getTime() + this.options.rateLimit.window),
      };
    }

    if (this.rateLimitState.count >= this.options.rateLimit.max) {
      return false;
    }

    this.rateLimitState.count++;
    return true;
  }

  /**
   * Start processing jobs
   */
  private startProcessing(): void {
    if (this.isProcessing || this.isPaused) {
      return;
    }

    this.isProcessing = true;
    this.processJobs();
  }

  /**
   * Process jobs from the queue
   */
  private async processJobs(): Promise<void> {
    while (this.pendingJobs.length > 0 && this.processingJobs.size < this.options.concurrency) {
      const job = this.pendingJobs.shift();
      if (!job) break;

      // Check if job is scheduled for future
      if (isScheduledForFuture(job)) {
        // Re-insert and schedule
        this.insertJobByPriority(job);
        continue;
      }

      // Validate job can be processed
      const processor = this.processors.get(job.type);
      const validation = canProcessJob(job, !!processor);
      if (!validation.valid) {
        logger.warn(validation.error || 'Job cannot be processed', { jobId: job.id });
        job.status = JobStatus.FAILED;
        job.failedAt = new Date();
        job.error = validation.error;
        this.emit(QUEUE_EVENTS.JOB_FAILED, job);
        continue;
      }

      // Start processing
      this.processingJobs.set(job.id, { job });
      this.processJob(job, processor!).catch(error => {
        logger.error('Error processing job', {
          jobId: job.id,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }

    // Update metrics
    if (this.options.enableMetrics) {
      updateConcurrencyMetrics(this.metrics, this.processingJobs.size);
    }

    // If there are still pending jobs, schedule next processing cycle
    if (this.pendingJobs.length > 0) {
      this.scheduleNextProcessing();
    } else {
      this.isProcessing = false;
    }
  }

  /**
   * Process a single job with timeout handling, middleware, and circuit breaker
   */
  private async processJob(job: Job<T>, processor: QueueProcessor<T>): Promise<void> {
    job.status = JobStatus.PROCESSING;
    job.attempts += 1;
    job.startedAt = new Date();

    // Get middleware chain
    const middlewareChain = this.middlewareChains.get(job.type);

    // Execute before middleware
    if (middlewareChain) {
      try {
        await middlewareChain.executeBefore(job);
      } catch (error) {
        // Middleware error - fail job
        job.status = JobStatus.FAILED;
        job.failedAt = new Date();
        job.error = error instanceof Error ? error.message : String(error);
        this.processingJobs.delete(job.id);
        this.handleJobFailure(job);
        return;
      }
    }

    // Set timeout
    const timeout = job.timeout || this.options.defaultTimeout;
    const timeoutId = setTimeout(() => {
      if (job.status === JobStatus.PROCESSING) {
        this.handleJobTimeout(job);
      }
    }, timeout);

    const processing = this.processingJobs.get(job.id);
    if (processing) {
      processing.timeoutId = timeoutId;
    }

    this.emit(QUEUE_EVENTS.JOB_PROCESSING, job);

    // Get circuit breaker
    const circuitBreaker = this.circuitBreakers.get(job.type);
    let result: any;

    try {
      // Execute with circuit breaker if configured
      if (circuitBreaker) {
        result = await circuitBreaker.execute(
          () => processor.process(job),
          () => {
            if (this.options.enableMetrics) {
              this.metrics.circuitBreakerTrips++;
            }
            logger.warn('Circuit breaker is open, job rejected', { jobId: job.id, type: job.type });
          }
        );
      } else {
        result = await processor.process(job);
      }

      // Clear timeout
      clearTimeout(timeoutId);

      // Job completed successfully
      job.status = JobStatus.COMPLETED;
      job.completedAt = new Date();
      job.progress = 100;
      this.processingJobs.delete(job.id);

      const duration = calculateJobDuration(job);

      if (this.options.enableMetrics) {
        updateMetricsOnCompletion(this.metrics, job, duration);
      }

      // Store job result
      const jobResult: JobResult<T> = {
        jobId: job.id,
        success: true,
        data: result,
        duration,
        completedAt: job.completedAt,
      };
      this.jobResults.set(job.id, jobResult);

      logger.info('Job completed successfully', {
        jobId: job.id,
        type: job.type,
        attempts: job.attempts,
        duration,
      });

      // Execute after middleware
      if (middlewareChain) {
        await middlewareChain.executeAfter(job, result);
      }

      this.emit(QUEUE_EVENTS.JOB_COMPLETED, job);
      this.processJobs(); // Process next job

    } catch (error) {
      clearTimeout(timeoutId);
      const errorMessage = error instanceof Error ? error.message : String(error);
      job.error = errorMessage;

      // Store failed result
      const duration = calculateJobDuration(job);
      const jobResult: JobResult<T> = {
        jobId: job.id,
        success: false,
        error: errorMessage,
        duration,
        completedAt: new Date(),
      };
      this.jobResults.set(job.id, jobResult);

      // Execute error middleware
      if (middlewareChain && error instanceof Error) {
        await middlewareChain.executeOnError(job, error);
      }

      // Check if we should retry
      if (canRetryJob(job)) {
        job.status = JobStatus.RETRYING;
        const delay = this.calculateRetryDelay(job);

        logger.warn('Job failed, will retry', {
          jobId: job.id,
          type: job.type,
          attempts: job.attempts,
          maxAttempts: job.maxAttempts,
          retryDelay: delay,
          error: errorMessage,
        });

        this.processingJobs.delete(job.id);
        this.emit(QUEUE_EVENTS.JOB_RETRYING, job);

        // Schedule retry
        setTimeout(() => {
          if (job.status === JobStatus.RETRYING) {
            job.status = JobStatus.PENDING;
            this.insertJobByPriority(job);
            this.processJobs();
          }
        }, delay);

      } else {
        // Max attempts reached
        this.handleJobFailure(job);
      }
    }
  }

  /**
   * Handle job timeout
   */
  private handleJobTimeout(job: Job<T>): void {
    job.status = JobStatus.TIMEOUT;
    job.timeoutAt = new Date();
    job.error = ERROR_MESSAGES.JOB_TIMEOUT(job.timeout || this.options.defaultTimeout);

    this.processingJobs.delete(job.id);

    if (this.options.enableMetrics) {
      updateMetricsOnFailure(this.metrics);
    }

    logger.error('Job timed out', {
      jobId: job.id,
      type: job.type,
      timeout: job.timeout || this.options.defaultTimeout,
    });

    // Notify processor
    const processor = this.processors.get(job.type);
    if (processor?.onTimeout) {
      try {
        const timeoutResult = processor.onTimeout(job);
        // Check if result is a Promise
        if (timeoutResult && typeof timeoutResult === 'object' && 'then' in timeoutResult) {
          (timeoutResult as Promise<void>).catch((error: Error) => {
            logger.error('Error in timeout handler', { jobId: job.id, error });
          });
        }
      } catch (error) {
        logger.error('Error in timeout handler', { jobId: job.id, error });
      }
    }

    this.emit(QUEUE_EVENTS.JOB_TIMEOUT, job);

    // Move to DLQ if enabled
    if (this.options.enableDeadLetterQueue) {
      this.deadLetterQueue.push(job);
      this.emit(QUEUE_EVENTS.JOB_DEADLETTER, job);
    }

    this.processJobs();
  }

  /**
   * Handle job failure
   */
  private handleJobFailure(job: Job<T>): void {
    job.status = JobStatus.FAILED;
    job.failedAt = new Date();
    this.processingJobs.delete(job.id);

    if (this.options.enableMetrics) {
      updateMetricsOnFailure(this.metrics);
    }

    logger.error('Job failed after maximum attempts', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      error: job.error,
    });

    this.emit(QUEUE_EVENTS.JOB_FAILED, job);

    // Move to DLQ if enabled
    if (this.options.enableDeadLetterQueue) {
      this.deadLetterQueue.push(job);
      this.emit(QUEUE_EVENTS.JOB_DEADLETTER, job);
    }

    this.processJobs();
  }

  /**
   * Calculate retry delay with exponential backoff
   */
  private calculateRetryDelay(job: Job<T>): number {
    if (!this.options.retryBackoff) {
      return job.retryDelay || this.options.retryDelay;
    }

    // Exponential backoff: delay * 2^(attempts - 1)
    const baseDelay = job.retryDelay || this.options.retryDelay;
    return baseDelay * Math.pow(2, job.attempts - 1);
  }

  /**
   * Schedule next processing cycle
   */
  private scheduleNextProcessing(): void {
    if (this.processingInterval) {
      return;
    }

    this.processingInterval = setTimeout(() => {
      this.processingInterval = null;
      this.processJobs();
    }, TIMING.PROCESSING_CHECK_INTERVAL);
  }

  /**
   * Remove completed/failed jobs older than specified time
   */
  cleanup(maxAge: number = TIMING.JOB_CLEANUP_MAX_AGE): void {
    const now = Date.now();
    const jobsToRemove: string[] = [];

    for (const [jobId, job] of this.jobs.entries()) {
      if (
        (job.status === JobStatus.COMPLETED || job.status === JobStatus.FAILED || job.status === JobStatus.TIMEOUT) &&
        job.completedAt &&
        now - job.completedAt.getTime() > maxAge
      ) {
        jobsToRemove.push(jobId);
      }
    }

    for (const jobId of jobsToRemove) {
      this.jobs.delete(jobId);
    }

    if (jobsToRemove.length > 0) {
      logger.info(`Cleaned up ${jobsToRemove.length} old jobs`);
    }
  }

  /**
   * Health check
   */
  healthCheck(): { healthy: boolean; issues: string[] } {
    const issues: string[] = [];
    const stats = this.getStats();

    // Check if queue is processing
    if (!this.isProcessing && stats.pending > 0) {
      issues.push('Queue is not processing but has pending jobs');
    }

    // Check error rate
    if (stats.errorRate > HEALTH_THRESHOLDS.HIGH_ERROR_RATE) {
      issues.push(`High error rate: ${stats.errorRate.toFixed(2)}%`);
    }

    // Check if processors are registered
    if (this.processors.size === 0) {
      issues.push('No processors registered');
    }

    // Check memory usage (approximate)
    if (this.jobs.size > HEALTH_THRESHOLDS.HIGH_JOB_COUNT) {
      issues.push(`High job count: ${this.jobs.size} jobs in memory`);
    }

    return {
      healthy: issues.length === 0,
      issues,
    };
  }

  /**
   * Stop processing (graceful shutdown)
   */
  async stop(): Promise<void> {
    if (this.processingInterval) {
      clearTimeout(this.processingInterval);
      this.processingInterval = null;
    }

    // Cancel all timeouts
    for (const processing of this.processingJobs.values()) {
      if (processing.timeoutId) {
        clearTimeout(processing.timeoutId);
      }
    }

    // Wait for current jobs to complete (with timeout)
    const startTime = Date.now();

    while (this.processingJobs.size > 0 && (Date.now() - startTime) < TIMING.SHUTDOWN_MAX_WAIT) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Cancel remaining jobs
    for (const [jobId, processing] of this.processingJobs.entries()) {
      const job = processing.job;
      job.status = JobStatus.CANCELLED;
      this.emit(QUEUE_EVENTS.JOB_CANCELLED, job);
    }

    this.processingJobs.clear();
    this.isProcessing = false;
    logger.info('Queue processing stopped');
  }
}
