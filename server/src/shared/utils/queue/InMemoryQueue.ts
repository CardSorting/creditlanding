/**
 * In-Memory Queue (Refactored)
 * Production-ready in-memory queue implementation
 * Following industry best practices with centralized architecture
 * 
 * Architecture:
 * - QueueContext: Single source of truth for all dependencies
 * - Centralized state management (QueueState)
 * - Job state machine (JobStateMachine)
 * - Event manager (EventManager)
 * - Service layer (JobLifecycleService, QueueProcessingService, JobManagementService)
 * - OperationDispatcher: Unified operation handling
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
  TIMING,
  ERROR_MESSAGES,
  HEALTH_THRESHOLDS,
} from './config/QueueConfig';
import { calculateStats } from './utils/MetricsCalculator';
import { QueueContext } from './core/QueueContext';
import { OperationDispatcher } from './core/OperationDispatcher';
import { TimeoutManager } from './core/TimeoutManager';
import { OperationRegistry } from './core/OperationRegistry';


/**
 * In-Memory Queue
 * Refactored with QueueContext for single source of truth
 * All dependencies accessed through centralized context
 */
export class InMemoryQueue<T = any> extends EventEmitter {
  // Centralized context - single source of truth for all dependencies
  private readonly context: QueueContext<T>;
  
  // Operation dispatcher for unified operation handling
  private readonly dispatcher: OperationDispatcher<T>;

  constructor(options: QueueOptions = {}) {
    super();
    
    // Initialize centralized context (single source of truth)
    this.context = new QueueContext<T>(options);
    
    // Initialize operation dispatcher
    this.dispatcher = new OperationDispatcher(this.context);
    
    // Forward events from EventManager to this EventEmitter
    this.setupEventForwarding();
  }

  /**
   * Get context for advanced usage
   */
  getContext(): QueueContext<T> {
    return this.context;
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
      this.context.events.on(eventName, (...args: any[]) => {
        this.emit(eventName, ...args);
      });
    }
  }

  /**
   * Add a job to the queue
   */
  async add(type: string, data: T, options?: JobAddOptions): Promise<string> {
    // Rate limiting check (centralized rate limiter)
    if (this.context.options.rateLimit && !this.context.rateLimiter.checkRateLimit(this.context.options.rateLimit)) {
      throw new Error(ERROR_MESSAGES.RATE_LIMIT_EXCEEDED);
    }

    // Use centralized job management service through context
    const jobId = await this.context.management.addJob(type, data, options, this.context.options);
    
    // Start processing
    this.startProcessing();
    
    return jobId;
  }

  /**
   * Register a processor for a job type with optional middleware
   */
  process(type: string, processor: QueueProcessor<T>, middleware?: JobMiddleware<T>[]): void {
    this.context.state.processors.set(type, processor);

    // Initialize middleware chain
    if (middleware && middleware.length > 0) {
      const chain = new JobMiddlewareChain<T>();
      for (const mw of middleware) {
        chain.use(mw);
      }
      this.context.state.middlewareChains.set(type, chain);
    }

    // Initialize circuit breaker if configured
    if (this.context.options.circuitBreaker) {
      this.context.state.circuitBreakers.set(type, new CircuitBreaker({
        failureThreshold: this.context.options.circuitBreaker.failureThreshold,
        resetTimeout: this.context.options.circuitBreaker.resetTimeout,
      }));
    }

    logger.info('Processor registered for job type', {
      type,
      hasMiddleware: middleware && middleware.length > 0,
      hasCircuitBreaker: !!this.context.options.circuitBreaker,
    });
    
    this.startProcessing();
  }

  /**
   * Pause queue processing
   */
  pause(): void {
    this.context.state.isPaused = true;
    logger.info('Queue processing paused');
    this.context.events.emitQueuePaused();
  }

  /**
   * Resume queue processing
   */
  resume(): void {
    this.context.state.isPaused = false;
    logger.info('Queue processing resumed');
    this.context.events.emitQueueResumed();
    this.startProcessing();
  }

  /**
   * Get job result
   */
  getJobResult(jobId: string): JobResult<T> | undefined {
    return this.context.state.jobResults.get(jobId);
  }

  /**
   * Replay a failed job from DLQ
   */
  async replayJob(jobId: string): Promise<string> {
    const job = this.context.state.deadLetterQueue.find(j => j.id === jobId);
    if (!job) {
      throw new Error(ERROR_MESSAGES.JOB_NOT_FOUND(jobId));
    }

    // Use centralized lifecycle service through context
    this.context.lifecycle.replayJob(job);
    
    // Re-insert into priority queue
    this.context.management.insertJobByPriority(job);
    
    this.startProcessing();
    
    return jobId;
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): Job<T> | undefined {
    return this.context.state.getJob(jobId);
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): string | null {
    const job = this.context.state.getJob(jobId);
    return job?.status || null;
  }

  /**
   * Update job progress
   */
  updateProgress(jobId: string, progress: number): void {
    const job = this.context.state.getJob(jobId);
    if (job && job.status === JobStatus.PROCESSING) {
      job.progress = Math.max(0, Math.min(100, progress));
      this.context.events.emitJobProgress(job);
    }
  }

  /**
   * Cancel a job
   */
  async cancel(jobId: string): Promise<boolean> {
    const job = this.context.state.getJob(jobId);
    if (!job) return false;

    // Use centralized lifecycle service through context
    return this.context.lifecycle.cancelJob(job);
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    return calculateStats(this.context.state.getAllJobs());
  }

  /**
   * Get detailed metrics
   */
  getMetrics(): QueueMetrics {
    return {
      ...this.context.metrics,
      currentConcurrency: this.context.state.getProcessingCount(),
    };
  }

  /**
   * Get dead letter queue
   */
  getDeadLetterQueue(): Job<T>[] {
    return [...this.context.state.deadLetterQueue];
  }


  /**
   * Start processing jobs
   */
  private startProcessing(): void {
    if (this.context.state.isProcessing || this.context.state.isPaused) {
      return;
    }

    this.context.state.isProcessing = true;
    this.context.processing.processJobs().then(() => {
      this.context.state.isProcessing = false;
      
      // If there are still pending jobs, schedule next processing cycle
      if (this.context.state.getPendingCount() > 0) {
        this.context.processing.scheduleNextProcessing();
      }
    }).catch(error => {
      this.context.state.isProcessing = false;
      logger.error('Error in processing loop', { error });
    });
  }

  /**
   * Remove completed/failed jobs older than specified time
   */
  cleanup(maxAge: number = TIMING.JOB_CLEANUP_MAX_AGE): void {
    const now = Date.now();
    const jobsToRemove: string[] = [];

    for (const [jobId, job] of this.context.state.jobs.entries()) {
      if (
        (OperationRegistry.isTerminal(job) || OperationRegistry.isErrorState(job)) &&
        job.completedAt &&
        now - job.completedAt.getTime() > maxAge
      ) {
        jobsToRemove.push(jobId);
      }
    }

    // Use centralized cleanup operation
    for (const jobId of jobsToRemove) {
      OperationRegistry.cleanupJob(jobId, this.context.state, (job) => {
        const isOld = !!(job.completedAt && (now - job.completedAt.getTime() > maxAge));
        const isTerminalOrError = OperationRegistry.isTerminal(job) || OperationRegistry.isErrorState(job);
        return isOld && isTerminalOrError;
      });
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
    if (!this.context.state.isProcessing && stats.pending > 0) {
      issues.push('Queue is not processing but has pending jobs');
    }

    // Check error rate
    if (stats.errorRate > HEALTH_THRESHOLDS.HIGH_ERROR_RATE) {
      issues.push(`High error rate: ${stats.errorRate.toFixed(2)}%`);
    }

    // Check if processors are registered
    if (this.context.state.processors.size === 0) {
      issues.push('No processors registered');
    }

    // Check memory usage (approximate)
    if (this.context.state.jobs.size > HEALTH_THRESHOLDS.HIGH_JOB_COUNT) {
      issues.push(`High job count: ${this.context.state.jobs.size} jobs in memory`);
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
    // Clear processing interval (centralized timeout management)
    TimeoutManager.clearInterval(this.context.state.processingInterval);
    this.context.state.processingInterval = null;

    // Cancel all timeouts (centralized operation)
    TimeoutManager.clearAllTimeouts(this.context.state.processingJobs);

    // Wait for current jobs to complete (with timeout)
    const startTime = Date.now();

    while (
      this.context.state.getProcessingCount() > 0 &&
      (Date.now() - startTime) < TIMING.SHUTDOWN_MAX_WAIT
    ) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Cancel remaining jobs (centralized operation)
    OperationRegistry.cancelAllProcessing(this.context.state, (job) => {
      this.context.lifecycle.cancelJob(job);
    });
    this.context.state.isProcessing = false;
    logger.info('Queue processing stopped');
  }
}

