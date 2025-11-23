/**
 * Job Lifecycle Service
 * Centralized business logic for job lifecycle management
 * Single source of truth for job processing logic
 * 
 * Architecture: Service layer pattern with BaseService for reduced boilerplate
 */

import { Job, JobStatus, QueueProcessor, QueueMetrics } from '../types';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { JobStateMachine } from '../core/JobStateMachine';
import { OperationRegistry } from '../core/OperationRegistry';
import { calculateJobDuration } from '../utils/JobFactory';
import { canProcessJob, canRetryJob } from '../utils/JobValidator';
import { updateMetricsOnCompletion, updateMetricsOnFailure } from '../utils/MetricsCalculator';
import { BaseService } from '../core/BaseService';
import { LifecycleServiceConfig } from '../config/ServiceConfig';

/**
 * Job Lifecycle Service
 * Handles all job lifecycle operations with centralized logic
 * Extends BaseService for common functionality
 */
export class JobLifecycleService<T = any> extends BaseService<T> {
  constructor(
    state: QueueState<T>,
    events: EventManager,
    metrics: QueueMetrics,
    config: LifecycleServiceConfig
  ) {
    super(state, events, metrics, config);
  }

  /**
   * Start processing a job
   */
  startJob(job: Job<T>, processor: QueueProcessor<T>): void {
    // Validate job can be processed
    const validation = canProcessJob(job, true);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Transition to processing state
    JobStateMachine.markProcessing(job);

    // Add to processing state
    this.getState().addProcessingJob(job.id, { job });

    // Emit event
    this.getEvents().emitJobProcessing(job);
  }

  /**
   * Complete a job successfully
   */
  completeJob(job: Job<T>, result: any): void {
    // Transition to completed state
    JobStateMachine.markCompleted(job);

    // Ensure completedAt is set
    if (!job.completedAt) {
      job.completedAt = new Date();
    }

    // Remove from processing
    this.getState().removeProcessingJob(job.id);

    // Calculate duration
    const duration = calculateJobDuration(job);

    // Update metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnCompletion(metrics, job, duration);
    });

    // Store result - always store, even if result is null/undefined
    // This ensures getJobResult() will find a record for completed jobs
    const jobResult = {
      jobId: job.id,
      success: true,
      data: result || null, // Explicitly handle null/undefined
      duration,
      completedAt: job.completedAt,
    };

    this.getState().jobResults.set(job.id, jobResult);

    // Log result structure for debugging
    this.logInfo('Job completed successfully', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      duration,
      hasResult: result !== null && result !== undefined,
      resultType: result ? typeof result : 'null',
      // Log key fields if result is an object
      ...(result && typeof result === 'object' && 'imageUrl' in result
        ? { hasImageUrl: Boolean(result.imageUrl), hasAvatarId: Boolean(result.avatarId) }
        : {}),
    });

    // Emit event
    this.getEvents().emitJobCompleted(job);
  }

  /**
   * Fail a job
   */
  failJob(job: Job<T>, error: string, shouldRetry: boolean): void {
    // Remove from processing and clear timeout (centralized operation)
    OperationRegistry.removeFromProcessing(job.id, this.getState());

    // Update metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnFailure(metrics);
    });

    // Check if should retry
    if (shouldRetry && canRetryJob(job)) {
      this.retryJob(job, error);
    } else {
      // Max attempts reached - mark as failed
      JobStateMachine.markFailed(job, error);

      this.logError('Job failed after maximum attempts', {
        jobId: job.id,
        type: job.type,
        attempts: job.attempts,
        error,
      });

      // Emit event
      this.getEvents().emitJobFailed(job);
    }
  }

  /**
   * Retry a job
   */
  private retryJob(job: Job<T>, error: string): void {
    // Transition to retrying state
    JobStateMachine.markRetrying(job);
    job.error = error;

    this.logWarn('Job will be retried', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      error,
    });

    // Emit event
    this.getEvents().emitJobRetrying(job);
  }

  /**
   * Timeout a job
   */
  timeoutJob(job: Job<T>, timeout: number): void {
    // Remove from processing and clear timeout (centralized operation)
    OperationRegistry.removeFromProcessing(job.id, this.getState());

    // Transition to timeout state
    JobStateMachine.markTimeout(job, timeout);

    // Update metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnFailure(metrics);
    });

    this.logError('Job timed out', {
      jobId: job.id,
      type: job.type,
      timeout,
    });

    // Emit event
    this.getEvents().emitJobTimeout(job);
  }

  /**
   * Cancel a job
   */
  cancelJob(job: Job<T>): boolean {
    // Check if job can be cancelled (centralized check)
    if (OperationRegistry.isTerminal(job)) {
      return false;
    }

    // Remove from pending if there
    this.getState().removePendingJob(job.id);

    // Remove from processing and clear timeout (centralized operation)
    OperationRegistry.removeFromProcessing(job.id, this.getState());

    // Transition to cancelled state
    JobStateMachine.markCancelled(job);

    // Emit event
    this.getEvents().emitJobCancelled(job);

    return true;
  }

  /**
   * Move job to dead letter queue
   */
  moveToDeadLetterQueue(job: Job<T>): void {
    this.getState().addToDeadLetterQueue(job);
    this.getEvents().emitJobDeadLetter(job);
  }

  /**
   * Replay job from dead letter queue
   */
  replayJob(job: Job<T>): void {
    // Reset job state
    JobStateMachine.resetForReplay(job);

    // Remove from DLQ
    this.getState().removeFromDeadLetterQueue(job.id);

    // Add back to pending
    this.getState().addPendingJob(job);

    this.logInfo('Job replayed from DLQ', { jobId: job.id });
  }
}

