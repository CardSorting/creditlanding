/**
 * Retry Manager
 * Centralized retry logic and delay calculation
 * Single source of truth for all retry operations
 * 
 * Architecture: Manager pattern for centralized retry strategy
 */

import { Job, JobStatus } from '../types';
import { QueueState } from './QueueState';
import { JobStateMachine } from './JobStateMachine';
import { TIMING } from '../config/QueueConfig';

/**
 * Retry configuration
 */
export interface RetryConfig {
  retryBackoff: boolean;
  retryDelay: number;
}

/**
 * Retry Manager
 * Manages all retry operations with centralized logic
 */
export class RetryManager {
  /**
   * Calculate retry delay with exponential backoff support
   */
  static calculateRetryDelay(job: Job, config: RetryConfig): number {
    if (!config.retryBackoff) {
      return job.retryDelay || config.retryDelay;
    }

    // Exponential backoff: delay * 2^(attempts - 1)
    const baseDelay = job.retryDelay || config.retryDelay;
    return baseDelay * Math.pow(2, job.attempts - 1);
  }

  /**
   * Schedule job retry
   */
  static scheduleRetry<T>(
    job: Job<T>,
    delay: number,
    state: QueueState<T>,
    onRetry: () => void
  ): NodeJS.Timeout {
    return setTimeout(() => {
      if (job.status === JobStatus.RETRYING) {
        job.status = JobStatus.PENDING;
        state.addPendingJob(job);
        onRetry();
      }
    }, delay);
  }

  /**
   * Check if job should be retried
   */
  static shouldRetry(job: Job): boolean {
    return job.attempts < job.maxAttempts;
  }

  /**
   * Get next retry attempt number
   */
  static getNextAttemptNumber(job: Job): number {
    return job.attempts + 1;
  }
}

