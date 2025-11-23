/**
 * Job Lifecycle Service
 * Centralized business logic for job lifecycle management
 * Single source of truth for job processing logic
 * 
 * Architecture: Service layer pattern for business logic separation
 */

import { Job, JobStatus, QueueProcessor } from '../types';
import { JobStateMachine } from '../core/JobStateMachine';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { calculateJobDuration, calculateWaitTime } from '../utils/JobFactory';
import { canProcessJob, canRetryJob } from '../utils/JobValidator';
import { updateMetricsOnCompletion, updateMetricsOnFailure } from '../utils/MetricsCalculator';
import { QueueMetrics } from '../types';
import logger from '../../logger';

/**
 * Job Lifecycle Service
 * Handles all job lifecycle operations with centralized logic
 */
export class JobLifecycleService<T = any> {
  constructor(
    private state: QueueState<T>,
    private events: EventManager,
    private metrics: QueueMetrics,
    private enableMetrics: boolean
  ) {}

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
    this.state.addProcessingJob(job.id, { job });

    // Emit event
    this.events.emitJobProcessing(job);
  }

  /**
   * Complete a job successfully
   */
  completeJob(job: Job<T>, result: any): void {
    // Transition to completed state
    JobStateMachine.markCompleted(job);

    // Remove from processing
    this.state.removeProcessingJob(job.id);

    // Calculate duration
    const duration = calculateJobDuration(job);

    // Update metrics
    if (this.enableMetrics) {
      updateMetricsOnCompletion(this.metrics, job, duration);
    }

    // Store result
    this.state.jobResults.set(job.id, {
      jobId: job.id,
      success: true,
      data: result,
      duration,
      completedAt: job.completedAt,
    });

    logger.info('Job completed successfully', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      duration,
    });

    // Emit event
    this.events.emitJobCompleted(job);
  }

  /**
   * Fail a job
   */
  failJob(job: Job<T>, error: string, shouldRetry: boolean): void {
    // Remove from processing
    const processingState = this.state.removeProcessingJob(job.id);

    // Clear timeout if exists
    if (processingState?.timeoutId) {
      clearTimeout(processingState.timeoutId);
    }

    // Update metrics
    if (this.enableMetrics) {
      updateMetricsOnFailure(this.metrics);
    }

    // Check if should retry
    if (shouldRetry && canRetryJob(job)) {
      this.retryJob(job, error);
    } else {
      // Max attempts reached - mark as failed
      JobStateMachine.markFailed(job, error);

      logger.error('Job failed after maximum attempts', {
        jobId: job.id,
        type: job.type,
        attempts: job.attempts,
        error,
      });

      // Emit event
      this.events.emitJobFailed(job);
    }
  }

  /**
   * Retry a job
   */
  private retryJob(job: Job<T>, error: string): void {
    // Transition to retrying state
    JobStateMachine.markRetrying(job);
    job.error = error;

    logger.warn('Job will be retried', {
      jobId: job.id,
      type: job.type,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      error,
    });

    // Emit event
    this.events.emitJobRetrying(job);
  }

  /**
   * Timeout a job
   */
  timeoutJob(job: Job<T>, timeout: number): void {
    // Remove from processing
    const processingState = this.state.removeProcessingJob(job.id);

    // Clear timeout if exists
    if (processingState?.timeoutId) {
      clearTimeout(processingState.timeoutId);
    }

    // Transition to timeout state
    JobStateMachine.markTimeout(job, timeout);

    // Update metrics
    if (this.enableMetrics) {
      updateMetricsOnFailure(this.metrics);
    }

    logger.error('Job timed out', {
      jobId: job.id,
      type: job.type,
      timeout,
    });

    // Emit event
    this.events.emitJobTimeout(job);
  }

  /**
   * Cancel a job
   */
  cancelJob(job: Job<T>): boolean {
    // Check if job can be cancelled
    if (JobStateMachine.isTerminal(job.status)) {
      return false;
    }

    // Remove from pending if there
    this.state.removePendingJob(job.id);

    // Remove from processing if there
    const processingState = this.state.removeProcessingJob(job.id);
    if (processingState?.timeoutId) {
      clearTimeout(processingState.timeoutId);
    }

    // Transition to cancelled state
    JobStateMachine.markCancelled(job);

    // Emit event
    this.events.emitJobCancelled(job);

    return true;
  }

  /**
   * Move job to dead letter queue
   */
  moveToDeadLetterQueue(job: Job<T>): void {
    this.state.addToDeadLetterQueue(job);
    this.events.emitJobDeadLetter(job);
  }

  /**
   * Replay job from dead letter queue
   */
  replayJob(job: Job<T>): void {
    // Reset job state
    JobStateMachine.resetForReplay(job);

    // Remove from DLQ
    this.state.removeFromDeadLetterQueue(job.id);

    // Add back to pending
    this.state.addPendingJob(job);

    logger.info('Job replayed from DLQ', { jobId: job.id });
  }
}

