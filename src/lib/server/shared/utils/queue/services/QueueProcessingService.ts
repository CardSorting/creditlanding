/**
 * Queue Processing Service
 * Centralized business logic for queue processing operations
 * Single source of truth for processing logic
 * 
 * Architecture: Service layer pattern with BaseService for reduced boilerplate
 */

import { Job, QueueProcessor, JobStatus, QueueMetrics } from '../types';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { BaseService } from '../core/BaseService';
import { JobLifecycleService } from './JobLifecycleService';
import { TimeoutManager } from '../core/TimeoutManager';
import { RetryManager } from '../core/RetryManager';
import { JobScheduler } from '../core/JobScheduler';
import { OperationRegistry } from '../core/OperationRegistry';
import { canProcessJob, isScheduledForFuture } from '../utils/JobValidator';
import { updateConcurrencyMetrics } from '../utils/MetricsCalculator';
import { TIMING } from '../config/QueueConfig';
import { CircuitBreaker } from '../utils/CircuitBreaker';
import { JobMiddlewareChain } from '../middleware/JobMiddleware';
import { ProcessingServiceConfig } from '../config/ServiceConfig';

/**
 * Queue Processing Service
 * Handles all queue processing operations with centralized logic
 * Extends BaseService for common functionality
 */
export class QueueProcessingService<T = any> extends BaseService<T> {
  constructor(
    state: QueueState<T>,
    events: EventManager,
    private readonly lifecycle: JobLifecycleService<T>,
    metrics: QueueMetrics,
    config: ProcessingServiceConfig
  ) {
    super(state, events, metrics, config);
  }
  
  /**
   * Get processing config with type safety
   */
  private get processingConfig(): ProcessingServiceConfig {
    return this.config as ProcessingServiceConfig;
  }

  /**
   * Process jobs from the queue
   */
  async processJobs(): Promise<void> {
    const state = this.getState();
    
    while (
      state.getPendingCount() > 0 &&
      state.getProcessingCount() < this.processingConfig.concurrency
    ) {
      const job = state.shiftNextPendingJob();
      if (!job) break;

      // Check if job is scheduled for future (centralized check)
      if (JobScheduler.shouldSchedule(job)) {
        // Re-insert and schedule (centralized operation)
        JobScheduler.scheduleJob(job, state, () => this.processJobs());
        continue;
      }

      // Get processor
      const processor = state.processors.get(job.type);
      const validation = canProcessJob(job, !!processor);
      
      if (!validation.valid) {
        this.logWarn(validation.error || 'Job cannot be processed', { jobId: job.id });
        this.lifecycle.failJob(job, validation.error || 'No processor available', false);
        continue;
      }

      // Start processing
      this.lifecycle.startJob(job, processor!);
      
      // Process asynchronously with error handling from BaseService
      this.executeJob(job, processor!).catch(error => {
        this.logError('Error processing job', {
          jobId: job.id,
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }

    // Update metrics using BaseService helper
    this.updateMetrics((metrics) => {
      updateConcurrencyMetrics(metrics, state.getProcessingCount());
    });
  }

  /**
   * Execute a single job with timeout, middleware, and circuit breaker
   */
  private async executeJob(job: Job<T>, processor: QueueProcessor<T>): Promise<void> {
    const state = this.getState();
    
    // Get middleware chain
    const middlewareChain = state.middlewareChains.get(job.type);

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

    // Set timeout (centralized timeout management)
    const timeout = job.timeout || this.processingConfig.defaultTimeout;
    const processingState = state.getProcessingJob(job.id);
    TimeoutManager.setJobTimeout(
      job,
      timeout,
      () => {
        this.lifecycle.timeoutJob(job, timeout);
        this.handleJobTimeout(job, processor);
      },
      processingState
    );

    // Get circuit breaker
    const circuitBreaker = state.circuitBreakers.get(job.type);
    let result: any;

    try {
      // Execute with circuit breaker if configured
      if (circuitBreaker) {
        result = await circuitBreaker.execute(
          () => processor.process(job),
          () => {
            this.incrementMetric('circuitBreakerTrips');
            this.logWarn('Circuit breaker is open, job rejected', {
              jobId: job.id,
              type: job.type,
            });
          }
        );
      } else {
        result = await processor.process(job);
      }

      // Clear timeout (centralized timeout management)
      if (processingState) {
        TimeoutManager.clearJobTimeout(processingState);
      }

      // Validate result before completing (for avatar generation jobs)
      // This ensures we don't mark jobs as complete with invalid results
      if (job.type === 'avatar-generation' && result) {
        if (typeof result === 'object' && 'imageUrl' in result) {
          const imageUrl = result.imageUrl;
          if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.trim().length === 0) {
            throw new Error(`Avatar generation job ${job.id} returned invalid imageUrl`);
          }
        }
      }

      // Job completed successfully - this will store result atomically
      this.lifecycle.completeJob(job, result);

      // Verify result is accessible after completion (defensive check)
      const storedResult = this.getState().jobResults.get(job.id);
      if (!storedResult && result !== null && result !== undefined) {
        this.logWarn('Result verification: Result may not be stored after completion', {
          jobId: job.id,
          hasResult: Boolean(result),
        });
      }

      // Execute after middleware
      if (middlewareChain) {
        await middlewareChain.executeAfter(job, result);
      }

      // Process next job
      await this.processJobs();

    } catch (error) {
      // Clear timeout (centralized timeout management)
      if (processingState) {
        TimeoutManager.clearJobTimeout(processingState);
      }
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Execute error middleware
      if (middlewareChain && error instanceof Error) {
        await middlewareChain.executeOnError(job, error);
      }

      // Check if we should retry
      const shouldRetry = job.attempts < job.maxAttempts;
      this.lifecycle.failJob(job, errorMessage, shouldRetry);

      // Schedule retry if needed (centralized retry management)
      if (shouldRetry) {
        const delay = RetryManager.calculateRetryDelay(job, {
          retryBackoff: this.processingConfig.retryBackoff,
          retryDelay: this.processingConfig.retryDelay,
        });
        RetryManager.scheduleRetry(job, delay, state, () => this.processJobs());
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
            this.logError('Error in timeout handler', { jobId: job.id, error });
          });
        }
      } catch (error) {
        this.logError('Error in timeout handler', { jobId: job.id, error });
      }
    }

    // Move to DLQ if enabled
    this.lifecycle.moveToDeadLetterQueue(job);
  }

  /**
   * Schedule next processing cycle
   */
  scheduleNextProcessing(): void {
    const state = this.getState();
    
    if (state.processingInterval) {
      return;
    }

    state.processingInterval = setTimeout(() => {
      state.processingInterval = null;
      this.processJobs();
    }, TIMING.PROCESSING_CHECK_INTERVAL);
  }
}

