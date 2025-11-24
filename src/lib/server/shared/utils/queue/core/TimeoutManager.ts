/**
 * Timeout Manager
 * Centralized timeout management for queue operations
 * Single source of truth for all timeout operations
 * 
 * Architecture: Manager pattern for centralized timeout lifecycle
 */

import { Job, JobStatus } from '../types';
import { ProcessingJobState } from './QueueState';
import logger from '../../logger';

/**
 * Timeout Manager
 * Manages all timeout operations with centralized lifecycle
 */
export class TimeoutManager {
  /**
   * Set timeout for a job
   */
  static setJobTimeout(
    job: Job,
    timeout: number,
    onTimeout: () => void,
    processingState?: ProcessingJobState
  ): NodeJS.Timeout {
    // Clear existing timeout if present
    if (processingState?.timeoutId) {
      this.clearTimeout(processingState.timeoutId);
    }

    const timeoutId = setTimeout(() => {
      if (job.status === JobStatus.PROCESSING) {
        logger.debug('Job timeout triggered', { jobId: job.id, timeout });
        onTimeout();
      }
    }, timeout);

    // Store timeout ID in processing state if provided
    if (processingState) {
      processingState.timeoutId = timeoutId;
    }

    return timeoutId;
  }

  /**
   * Clear a timeout
   */
  static clearTimeout(timeoutId: NodeJS.Timeout | undefined): void {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Clear timeout from processing state
   */
  static clearJobTimeout(processingState?: ProcessingJobState): void {
    if (processingState?.timeoutId) {
      this.clearTimeout(processingState.timeoutId);
      processingState.timeoutId = undefined;
    }
  }

  /**
   * Clear all timeouts from a map of processing states
   */
  static clearAllTimeouts(processingJobs: Map<string, ProcessingJobState>): void {
    for (const processingState of processingJobs.values()) {
      this.clearJobTimeout(processingState);
    }
  }

  /**
   * Clear interval timeout
   */
  static clearInterval(intervalId: NodeJS.Timeout | null): void {
    if (intervalId) {
      clearTimeout(intervalId);
    }
  }
}

