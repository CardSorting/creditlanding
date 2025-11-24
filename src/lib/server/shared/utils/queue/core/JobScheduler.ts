/**
 * Job Scheduler
 * Centralized job scheduling logic
 * Single source of truth for scheduled job operations
 * 
 * Architecture: Manager pattern for centralized scheduling
 */

import { Job, JobStatus } from '../types';
import { QueueState } from './QueueState';
import { isScheduledForFuture } from '../utils/JobValidator';

/**
 * Job Scheduler
 * Manages scheduled job operations with centralized logic
 */
export class JobScheduler {
  /**
   * Schedule a job for future execution
   */
  static scheduleJob<T>(
    job: Job<T>,
    state: QueueState<T>,
    onSchedule: () => void
  ): NodeJS.Timeout | null {
    if (!isScheduledForFuture(job) || !job.scheduledAt) {
      return null;
    }

    const delay = job.scheduledAt.getTime() - Date.now();
    
    return setTimeout(() => {
      if (job.status === JobStatus.PENDING) {
        state.addPendingJob(job);
        onSchedule();
      }
    }, delay);
  }

  /**
   * Check if job should be scheduled
   */
  static shouldSchedule(job: Job): boolean {
    return isScheduledForFuture(job);
  }

  /**
   * Calculate delay until job should be executed
   */
  static calculateDelay(job: Job): number | null {
    if (!job.scheduledAt) {
      return null;
    }

    const delay = job.scheduledAt.getTime() - Date.now();
    return delay > 0 ? delay : null;
  }
}

