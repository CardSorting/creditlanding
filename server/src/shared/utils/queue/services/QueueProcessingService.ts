/**
 * Queue Processing Service
 * Centralized business logic for queue processing operations
 * Single source of truth for processing logic
 * 
 * Architecture: Service layer pattern for business logic separation
 */

import { Job, QueueProcessor, JobStatus } from '../types';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { JobLifecycleService } from './JobLifecycleService';
import { canProcessJob, isScheduledForFuture } from '../utils/JobValidator';
import { updateConcurrencyMetrics } from '../utils/MetricsCalculator';
import { QueueMetrics } from '../types';
import { TIMING } from '../config/QueueConfig';
import { CircuitBreaker } from '../utils/CircuitBreaker';
import { JobMiddlewareChain } from '../middleware/JobMiddleware';
import logger from '../../logger';

/**
 * Queue Processing Service
 * Handles all queue processing operations with centralized logic
 */
export class QueueProcessingService<T = any> {
  constructor(
    private state: QueueState<T>,
    private events: EventManager,
    private lifecycle: JobLifecycleService<T>,
    private metrics: QueueMetrics,
    private options: {
      concurrency: number;
      defaultTimeout: number;
      enableMetrics: boolean;
      retryBackoff: boolean;
      retryDelay: number;
    }
  ) {}

  /**
   * Process jobs from the queue
   */
  async processJobs(): Promise<void> {
    while (
      this.state.getPendingCount() > 0 &&
      this.state.getProcessingCount() < this.options.concurrency
    ) {
      const job = this.state.shiftNextPendingJob();
      if (!job) break;

      // Check if job is scheduled for future
      if (isScheduledForFuture(job)) {
        // Re-insert and schedule
        this.scheduleJob(job);
        continue;
      }

      // Get processor
      const processor = this.state.processors.get(job.type);
      const validation = canProcessJob(job, !!processor);
      
      if (!validation.valid) {
        logger.warn(validation.error || 'Job cannot be processed', { jobId: job.id });
        this.lifecycle.failJob(job, validation.error || 'No processor available', false);
        continue;
      }

      // Start processing
      this.lifecycle.startJob(job, processor!);
      
      // Process asynchronously
      this.executeJob(job, processor!).catch(error => {
        logger.error('Error processing job', {
          jobId: job.id,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }

    // Update metrics
    if (this.options.enableMetrics) {
      updateConcurrencyMetrics(this.metrics, this.state.getProcessingCount());
    }
  }

  /**
   * Execute a single job with timeout, middleware, and circuit breaker
   */
  private async executeJob(job: Job<T>, processor: QueueProcessor<T>): Promise<void> {
    // Get middleware chain
    const middlewareChain = this.state.middlewareChains.get(job.type);

    // Execute before middleware
    if (middlewareChain) {
      try {
        await middlewareChain.executeBefore(job);
      } catch (error) {
        // Middleware error - fail job
        this.lifecycle.failJob(
          job,
          error instanceof Error ? error.message : String(error),
          false
        );
        return;
      }
    }

    // Set timeout
    const timeout = job.timeout || this.options.defaultTimeout;
    const timeoutId = setTimeout(() => {
      if (job.status === JobStatus.PROCESSING) {
        this.lifecycle.timeoutJob(job, timeout);
        this.handleJobTimeout(job, processor);
      }
    }, timeout);

    // Store timeout in processing state
    const processingState = this.state.getProcessingJob(job.id);
    if (processingState) {
      processingState.timeoutId = timeoutId;
    }

    // Get circuit breaker
    const circuitBreaker = this.state.circuitBreakers.get(job.type);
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
            logger.warn('Circuit breaker is open, job rejected', {
              jobId: job.id,
              type: job.type,
            });
          }
        );
      } else {
        result = await processor.process(job);
      }

      // Clear timeout
      clearTimeout(timeoutId);

      // Job completed successfully
      this.lifecycle.completeJob(job, result);

      // Execute after middleware
      if (middlewareChain) {
        await middlewareChain.executeAfter(job, result);
      }

      // Process next job
      await this.processJobs();

    } catch (error) {
      clearTimeout(timeoutId);
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Execute error middleware
      if (middlewareChain && error instanceof Error) {
        await middlewareChain.executeOnError(job, error);
      }

      // Check if we should retry
      const shouldRetry = job.attempts < job.maxAttempts;
      this.lifecycle.failJob(job, errorMessage, shouldRetry);

      // Schedule retry if needed
      if (shouldRetry) {
        const delay = this.calculateRetryDelay(job);
        setTimeout(() => {
          if (job.status === JobStatus.RETRYING) {
            job.status = JobStatus.PENDING;
            this.state.addPendingJob(job);
            this.processJobs();
          }
        }, delay);
      } else {
        // Move to DLQ if enabled
        this.lifecycle.moveToDeadLetterQueue(job);
      }

      // Process next job
      await this.processJobs();
    }
  }

  /**
   * Handle job timeout
   */
  private handleJobTimeout(job: Job<T>, processor: QueueProcessor<T>): void {
    // Notify processor
    if (processor.onTimeout) {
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

    // Move to DLQ if enabled
    this.lifecycle.moveToDeadLetterQueue(job);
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
   * Schedule job for future execution
   */
  private scheduleJob(job: Job<T>): void {
    const delay = job.scheduledAt!.getTime() - Date.now();
    setTimeout(() => {
      if (job.status === JobStatus.PENDING) {
        this.state.addPendingJob(job);
        this.processJobs();
      }
    }, delay);
  }

  /**
   * Schedule next processing cycle
   */
  scheduleNextProcessing(): void {
    if (this.state.processingInterval) {
      return;
    }

    this.state.processingInterval = setTimeout(() => {
      this.state.processingInterval = null;
      this.processJobs();
    }, TIMING.PROCESSING_CHECK_INTERVAL);
  }
}

