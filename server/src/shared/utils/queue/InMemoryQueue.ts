/**
 * In-Memory Queue (Refactored)
 * Production-ready in-memory queue implementation
 * Following industry best practices with centralized architecture
 * 
 * Architecture:
 * - Centralized state management (QueueState)
 * - Job state machine (JobStateMachine)
 * - Event manager (EventManager)
 * - Service layer (JobLifecycleService, QueueProcessingService, JobManagementService)
 * - Single source of truth for all operations
 */

import { EventEmitter } from 'events';
import logger from '../logger';
import {
  Job,
  QueueOptions,
  QueueProcessor,
  QueueStats,
  QueueMetrics,
  JobResult,
  JobMiddleware,
  JobAddOptions,
  JobStatus,
} from './types';
import { CircuitBreaker } from './utils/CircuitBreaker';
import { JobMiddlewareChain } from './middleware/JobMiddleware';
import {
  mergeQueueOptions,
  TIMING,
  ERROR_MESSAGES,
  HEALTH_THRESHOLDS,
} from './config/QueueConfig';
import { calculateStats, createEmptyMetrics } from './utils/MetricsCalculator';
import { QueueState } from './core/QueueState';
import { EventManager } from './core/EventManager';
import { JobLifecycleService } from './services/JobLifecycleService';
import { QueueProcessingService } from './services/QueueProcessingService';
import { JobManagementService } from './services/JobManagementService';

/**
 * Rate limit state
 */
interface RateLimitState {
  count: number;
  resetAt: Date;
}

/**
 * In-Memory Queue
 * Refactored with centralized architecture for improved maintainability
 */
export class InMemoryQueue<T = any> extends EventEmitter {
  // Centralized state management
  private readonly state: QueueState<T>;
  
  // Centralized event management
  private readonly events: EventManager;
  
  // Service layer
  private readonly lifecycle: JobLifecycleService<T>;
  private readonly processing: QueueProcessingService<T>;
  private readonly management: JobManagementService<T>;
  
  // Configuration (merged with defaults)
  private readonly options: ReturnType<typeof mergeQueueOptions>;
  
  // Metrics
  private readonly metrics: QueueMetrics;
  
  // Rate limiting state
  private rateLimitState: RateLimitState | null = null;

  constructor(options: QueueOptions = {}) {
    super();
    
    // Merge options with defaults
    this.options = mergeQueueOptions(options);
    
    // Initialize centralized state
    this.state = new QueueState<T>();
    
    // Initialize event manager
    this.events = new EventManager();
    
    // Forward events from EventManager to this EventEmitter
    this.setupEventForwarding();
    
    // Initialize metrics
    this.metrics = createEmptyMetrics();
    
    // Initialize service layer
    this.lifecycle = new JobLifecycleService(
      this.state,
      this.events,
      this.metrics,
      this.options.enableMetrics
    );
    
    this.processing = new QueueProcessingService(
      this.state,
      this.events,
      this.lifecycle,
      this.metrics,
      {
        concurrency: this.options.concurrency,
        defaultTimeout: this.options.defaultTimeout,
        enableMetrics: this.options.enableMetrics,
        retryBackoff: this.options.retryBackoff,
        retryDelay: this.options.retryDelay,
      }
    );
    
    this.management = new JobManagementService(
      this.state,
      this.events,
      {
        maxQueueSize: this.options.maxQueueSize,
        deduplication: this.options.deduplication,
        batchOptions: this.options.batchOptions,
        enableMetrics: this.options.enableMetrics,
      },
      this.metrics
    );
  }

  /**
   * Forward events from EventManager to this EventEmitter
   * This ensures backward compatibility with existing code that listens to this EventEmitter
   */
  private setupEventForwarding(): void {
    // Forward specific events from EventManager to this EventEmitter
    const eventNames = [
      'job:added',
      'job:processing',
      'job:progress',
      'job:completed',
      'job:failed',
      'job:timeout',
      'job:retrying',
      'job:cancelled',
      'job:deadletter',
      'queue:paused',
      'queue:resumed',
    ] as const;
    
    for (const eventName of eventNames) {
      this.events.on(eventName, (...args: any[]) => {
        this.emit(eventName, ...args);
      });
    }
  }

  /**
   * Add a job to the queue
   */
  async add(type: string, data: T, options?: JobAddOptions): Promise<string> {
    // Rate limiting check
    if (this.options.rateLimit && !this.checkRateLimit()) {
      throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
    }

    // Use centralized job management service
    const jobId = await this.management.addJob(type, data, options, this.options);
    
    // Start processing
    this.startProcessing();
    
    return jobId;
  }

  /**
   * Register a processor for a job type with optional middleware
   */
  process(type: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void {
    this.state.processors.set(type, processor);

    // Initialize middleware chain
    if (middleware && middleware.length > 0) {
      const chain = new JobMiddlewareChain<T>();
      for (const mw of middleware) {
        chain.use(mw);
      }
      this.state.middlewareChains.set(type, chain);
    }

    // Initialize circuit breaker if configured
    if (this.options.circuitBreaker) {
      this.state.circuitBreakers.set(type, new CircuitBreaker({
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
    this.state.isPaused = true;
    logger.info('Queue processing paused');
    this.events.emitQueuePaused();
  }

  /**
   * Resume queue processing
   */
  resume(): void {
    this.state.isPaused = false;
    logger.info('Queue processing resumed');
    this.events.emitQueueResumed();
    this.startProcessing();
  }

  /**
   * Get job result
   */
  getJobResult(jobId: string): JobResult<T> | undefined {
    return this.state.jobResults.get(jobId);
  }

  /**
   * Replay a failed job from DLQ
   */
  async replayJob(jobId: string): Promise<string> {
    const job = this.state.deadLetterQueue.find(j => j.id === jobId);
    if (!job) {
      throw new Error(ERROR_MESSAGES.JOB_NOT_FOUND(jobId));
    }

    // Use centralized lifecycle service
    this.lifecycle.replayJob(job);
    
    // Re-insert into priority queue
    this.management.insertJobByPriority(job);
    
    this.startProcessing();
    
    return jobId;
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): Job<T> | undefined {
    return this.state.getJob(jobId);
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): string | null {
    const job = this.state.getJob(jobId);
    return job?.status || null;
  }

  /**
   * Update job progress
   */
  updateProgress(jobId: string, progress: number): void {
    const job = this.state.getJob(jobId);
    if (job && job.status === JobStatus.PROCESSING) {
      job.progress = Math.max(0, Math.min(100, progress));
      this.events.emitJobProgress(job);
    }
  }

  /**
   * Cancel a job
   */
  async cancel(jobId: string): Promise<boolean> {
    const job = this.state.getJob(jobId);
    if (!job) return false;

    // Use centralized lifecycle service
    return this.lifecycle.cancelJob(job);
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    return calculateStats(this.state.getAllJobs());
  }

  /**
   * Get detailed metrics
   */
  getMetrics(): QueueMetrics {
    return {
      ...this.metrics,
      currentConcurrency: this.state.getProcessingCount(),
    };
  }

  /**
   * Get dead letter queue
   */
  getDeadLetterQueue(): Job<T>[] {
    return [...this.state.deadLetterQueue];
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
    if (this.state.isProcessing || this.state.isPaused) {
      return;
    }

    this.state.isProcessing = true;
    this.processing.processJobs().then(() => {
      this.state.isProcessing = false;
      
      // If there are still pending jobs, schedule next processing cycle
      if (this.state.getPendingCount() > 0) {
        this.processing.scheduleNextProcessing();
      }
    }).catch(error => {
      this.state.isProcessing = false;
      logger.error('Error in processing loop', { error });
    });
  }

  /**
   * Remove completed/failed jobs older than specified time
   */
  cleanup(maxAge: number = TIMING.JOB_CLEANUP_MAX_AGE): void {
    const now = Date.now();
    const jobsToRemove: string[] = [];

    for (const [jobId, job] of this.state.jobs.entries()) {
      if (
        (job.status === JobStatus.COMPLETED || job.status === JobStatus.FAILED || job.status === JobStatus.TIMEOUT) &&
        job.completedAt &&
        now - job.completedAt.getTime() > maxAge
      ) {
        jobsToRemove.push(jobId);
      }
    }

    for (const jobId of jobsToRemove) {
      this.state.removeJob(jobId);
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
    if (!this.state.isProcessing && stats.pending > 0) {
      issues.push('Queue is not processing but has pending jobs');
    }

    // Check error rate
    if (stats.errorRate > HEALTH_THRESHOLDS.HIGH_ERROR_RATE) {
      issues.push(`High error rate: ${stats.errorRate.toFixed(2)}%`);
    }

    // Check if processors are registered
    if (this.state.processors.size === 0) {
      issues.push('No processors registered');
    }

    // Check memory usage (approximate)
    if (this.state.jobs.size > HEALTH_THRESHOLDS.HIGH_JOB_COUNT) {
      issues.push(`High job count: ${this.state.jobs.size} jobs in memory`);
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
    if (this.state.processingInterval) {
      clearTimeout(this.state.processingInterval);
      this.state.processingInterval = null;
    }

    // Cancel all timeouts
    for (const processing of this.state.processingJobs.values()) {
      if (processing.timeoutId) {
        clearTimeout(processing.timeoutId);
      }
    }

    // Wait for current jobs to complete (with timeout)
    const startTime = Date.now();

    while (
      this.state.getProcessingCount() > 0 &&
      (Date.now() - startTime) < TIMING.SHUTDOWN_MAX_WAIT
    ) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Cancel remaining jobs
    for (const [jobId, processing] of this.state.processingJobs.entries()) {
      const job = processing.job;
      this.lifecycle.cancelJob(job);
    }

    this.state.processingJobs.clear();
    this.state.isProcessing = false;
    logger.info('Queue processing stopped');
  }
}

