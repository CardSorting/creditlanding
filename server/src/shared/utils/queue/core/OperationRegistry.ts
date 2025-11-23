/**
 * Operation Registry
 * Centralized registry for common queue operations
 * Single source of truth for operation patterns
 * 
 * Architecture: Registry pattern for operation centralization
 */

import { Job, JobStatus } from '../types';
import { QueueState } from './QueueState';
import { ProcessingJobState } from './QueueState';
import { TimeoutManager } from './TimeoutManager';
import { RetryManager } from './RetryManager';
import { JobScheduler } from './JobScheduler';
import { JobStateMachine } from './JobStateMachine';

/**
 * Common operation patterns
 * Centralized operations to reduce boilerplate
 */
export class OperationRegistry {
  /**
   * Clear timeout for a processing job
   */
  static clearProcessingTimeout(processingState?: ProcessingJobState): void {
    TimeoutManager.clearJobTimeout(processingState);
  }

  /**
   * Remove job from processing state and clear timeout
   */
  static removeFromProcessing<T>(
    jobId: string,
    state: QueueState<T>
  ): ProcessingJobState | undefined {
    const processingState = state.removeProcessingJob(jobId);
    TimeoutManager.clearJobTimeout(processingState);
    return processingState;
  }

  /**
   * Cancel all processing jobs with cleanup
   */
  static cancelAllProcessing<T>(
    state: QueueState<T>,
    cancelJob: (job: Job<T>) => void
  ): void {
    TimeoutManager.clearAllTimeouts(state.processingJobs);
    
    for (const [jobId, processing] of state.processingJobs.entries()) {
      cancelJob(processing.job);
    }
    
    state.processingJobs.clear();
  }

  /**
   * Cleanup job with timeout clearing
   */
  static cleanupJob<T>(
    jobId: string,
    state: QueueState<T>,
    shouldRemove: (job: Job<T>) => boolean
  ): boolean {
    const job = state.getJob(jobId);
    if (!job || !shouldRemove(job)) {
      return false;
    }

    // Clear timeout if processing
    const processingState = state.getProcessingJob(jobId);
    TimeoutManager.clearJobTimeout(processingState);

    // Remove from state
    return state.removeJob(jobId);
  }

  /**
   * Check if job is in terminal state
   */
  static isTerminal(job: Job): boolean {
    return JobStateMachine.isTerminal(job.status);
  }

  /**
   * Check if job is in error state
   */
  static isErrorState(job: Job): boolean {
    return JobStateMachine.isErrorState(job.status);
  }

  /**
   * Check if job can be processed
   */
  static canProcess(job: Job): boolean {
    return JobStateMachine.canProcess(job.status);
  }

  /**
   * Schedule job if needed
   */
  static scheduleIfNeeded<T>(
    job: Job<T>,
    state: QueueState<T>,
    onSchedule: () => void
  ): NodeJS.Timeout | null {
    return JobScheduler.scheduleJob(job, state, onSchedule);
  }

  /**
   * Calculate retry delay
   */
  static calculateRetryDelay(job: Job, config: { retryBackoff: boolean; retryDelay: number }): number {
    return RetryManager.calculateRetryDelay(job, config);
  }

  /**
   * Check if job should be retried
   */
  static shouldRetry(job: Job): boolean {
    return RetryManager.shouldRetry(job);
  }
}

