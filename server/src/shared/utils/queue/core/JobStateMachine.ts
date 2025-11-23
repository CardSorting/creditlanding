/**
 * Job State Machine
 * Centralized job state transition management
 * Ensures valid state transitions and provides single source of truth for state logic
 * 
 * Architecture: State machine pattern following industry standards
 */

import { Job, JobStatus } from '../types';
import { ERROR_MESSAGES } from '../config/QueueConfig';

/**
 * Valid state transitions
 * Maps current state to allowed next states
 */
const VALID_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  [JobStatus.PENDING]: [JobStatus.PROCESSING, JobStatus.CANCELLED],
  [JobStatus.PROCESSING]: [JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.TIMEOUT, JobStatus.CANCELLED, JobStatus.RETRYING],
  [JobStatus.RETRYING]: [JobStatus.PENDING, JobStatus.CANCELLED],
  [JobStatus.COMPLETED]: [], // Terminal state
  [JobStatus.FAILED]: [JobStatus.PENDING], // Can be replayed
  [JobStatus.TIMEOUT]: [JobStatus.PENDING], // Can be replayed
  [JobStatus.CANCELLED]: [], // Terminal state
};

/**
 * Job State Machine
 * Manages all job state transitions with validation
 */
export class JobStateMachine {
  /**
   * Check if a state transition is valid
   */
  static canTransition(from: JobStatus, to: JobStatus): boolean {
    return VALID_TRANSITIONS[from]?.includes(to) ?? false;
  }

  /**
   * Transition job to new state (with validation)
   */
  static transition<T>(job: Job<T>, newStatus: JobStatus, error?: string): void {
    if (!this.canTransition(job.status, newStatus)) {
      throw new Error(
        `Invalid state transition from ${job.status} to ${newStatus} for job ${job.id}`
      );
    }

    const oldStatus = job.status;
    job.status = newStatus;

    // Set status-specific timestamps
    const now = new Date();
    switch (newStatus) {
      case JobStatus.PROCESSING:
        job.startedAt = now;
        break;
      case JobStatus.COMPLETED:
        job.completedAt = now;
        job.progress = 100;
        break;
      case JobStatus.FAILED:
        job.failedAt = now;
        if (error) {
          job.error = error;
        }
        break;
      case JobStatus.TIMEOUT:
        job.timeoutAt = now;
        if (error) {
          job.error = error;
        }
        break;
      case JobStatus.RETRYING:
        // Keep existing timestamps
        break;
    }

    // Clear error if transitioning to non-error state
    if (newStatus !== JobStatus.FAILED && newStatus !== JobStatus.TIMEOUT) {
      job.error = undefined;
    }
  }

  /**
   * Mark job as processing
   */
  static markProcessing<T>(job: Job<T>): void {
    this.transition(job, JobStatus.PROCESSING);
    job.attempts += 1;
  }

  /**
   * Mark job as completed
   */
  static markCompleted<T>(job: Job<T>): void {
    this.transition(job, JobStatus.COMPLETED);
  }

  /**
   * Mark job as failed
   */
  static markFailed<T>(job: Job<T>, error: string): void {
    this.transition(job, JobStatus.FAILED, error);
  }

  /**
   * Mark job as timeout
   */
  static markTimeout<T>(job: Job<T>, timeout: number): void {
    this.transition(job, JobStatus.TIMEOUT, ERROR_MESSAGES.JOB_TIMEOUT(timeout));
  }

  /**
   * Mark job as retrying
   */
  static markRetrying<T>(job: Job<T>): void {
    this.transition(job, JobStatus.RETRYING);
  }

  /**
   * Mark job as cancelled
   */
  static markCancelled<T>(job: Job<T>): void {
    this.transition(job, JobStatus.CANCELLED);
  }

  /**
   * Reset job for replay (from DLQ)
   */
  static resetForReplay<T>(job: Job<T>): void {
    // Allow transition from failed/timeout to pending for replay
    if (job.status === JobStatus.FAILED || job.status === JobStatus.TIMEOUT) {
      job.status = JobStatus.PENDING;
      job.attempts = 0;
      job.error = undefined;
      job.failedAt = undefined;
      job.timeoutAt = undefined;
      job.startedAt = undefined;
      job.completedAt = undefined;
      job.progress = undefined;
    } else {
      throw new Error(`Cannot replay job ${job.id} from state ${job.status}`);
    }
  }

  /**
   * Check if job is in a terminal state
   */
  static isTerminal(status: JobStatus): boolean {
    return status === JobStatus.COMPLETED || status === JobStatus.CANCELLED;
  }

  /**
   * Check if job is in an error state
   */
  static isErrorState(status: JobStatus): boolean {
    return status === JobStatus.FAILED || status === JobStatus.TIMEOUT;
  }

  /**
   * Check if job can be processed
   */
  static canProcess(status: JobStatus): boolean {
    return status === JobStatus.PENDING || status === JobStatus.RETRYING;
  }
}

