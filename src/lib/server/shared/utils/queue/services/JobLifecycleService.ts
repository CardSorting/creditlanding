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
   * Ensures result is stored atomically before status transition
   */
  completeJob(job: Job<T>, result: any): void {
    // Calculate duration first (before state change)
    const duration = calculateJobDuration(job);
    
    // Ensure completedAt timestamp is ready
    const completedAt = new Date();

    // Prepare job result object BEFORE any state changes
    // This ensures we have everything ready before atomic operations
    const jobResult = {
      jobId: job.id,
      success: true,
      data: result || null, // Explicitly handle null/undefined
      duration,
      completedAt,
    };

    // Store result FIRST (before status transition)
    // This ensures result is available immediately when status is checked
    const state = this.getState();
    state.jobResults.set(job.id, jobResult);

    // Verify result was stored successfully
    const storedResult = state.jobResults.get(job.id);
    if (!storedResult || storedResult.jobId !== job.id) {
      const error = `Failed to store result for job ${job.id}`;
      this.logError(error, { jobId: job.id, type: job.type });
      throw new Error(error);
    }

    // NOW transition to completed state (after result is confirmed stored)
    JobStateMachine.markCompleted(job);

    // Ensure completedAt is set on job object (should be set by state machine, but double-check)
    if (!job.completedAt) {
      job.completedAt = completedAt;
    }

    // Remove from processing (after result storage)
    state.removeProcessingJob(job.id);

    // Update metrics
    this.updateMetrics((metrics) => {
      updateMetricsOnCompletion(metrics, job, duration);
    });

    // Log result structure for debugging
    this.logInfo('Job completed successfully with result stored', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      duration,
      hasResult: result !== null && result !== undefined,
      resultType: result ? typeof result : 'null',
      resultStored: true,
      // Log key fields if result is an object
      ...(result && typeof result === 'object' && 'imageUrl' in result
        ? { 
            hasImageUrl: Boolean(result.imageUrl), 
            hasAvatarId: Boolean(result.avatarId),
            imageUrlLength: result.imageUrl ? String(result.imageUrl).length : 0,
          }
        : {}),
    });

    // Emit event (after everything is committed)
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

