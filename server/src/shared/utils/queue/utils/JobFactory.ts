/**
 * Job Factory
 * Centralized job creation logic
 * Reduces boilerplate and ensures consistency
 */

import { v4 as uuidv4 } from 'uuid';
import { Job, JobStatus, JobPriority, JobAddOptions } from '../types';
import { DEFAULT_QUEUE_CONFIG } from '../config/QueueConfig';

/**
 * Create a new job with default values
 */
export function createJob<T>(
  type: string,
  data: T,
  options?: JobAddOptions,
  queueDefaults?: typeof DEFAULT_QUEUE_CONFIG
): Job<T> {
  const now = new Date();
  const defaults = queueDefaults || DEFAULT_QUEUE_CONFIG;

  return {
    id: uuidv4(),
    type,
    data,
    status: options?.scheduledAt && options.scheduledAt > now
      ? JobStatus.PENDING
      : JobStatus.PENDING,
    priority: options?.priority || JobPriority.NORMAL,
    attempts: 0,
    maxAttempts: options?.maxAttempts || defaults.maxAttempts,
    createdAt: now,
    scheduledAt: options?.scheduledAt,
    retryDelay: options?.retryDelay || defaults.retryDelay,
    timeout: options?.timeout || defaults.defaultTimeout,
    tags: options?.tags,
    metadata: options?.metadata,
  };
}

/**
 * Reset job state for replay
 */
export function resetJobForReplay<T>(job: Job<T>): void {
  job.status = JobStatus.PENDING;
  job.attempts = 0;
  job.error = undefined;
  job.failedAt = undefined;
  job.timeoutAt = undefined;
  job.startedAt = undefined;
  job.completedAt = undefined;
  job.progress = undefined;
}

/**
 * Calculate job duration in milliseconds
 */
export function calculateJobDuration(job: Job): number {
  if (job.startedAt && job.completedAt) {
    return job.completedAt.getTime() - job.startedAt.getTime();
  }
  if (job.startedAt) {
    return Date.now() - job.startedAt.getTime();
  }
  return 0;
}

/**
 * Calculate wait time (time from creation to start)
 */
export function calculateWaitTime(job: Job): number {
  if (job.createdAt && job.startedAt) {
    return job.startedAt.getTime() - job.createdAt.getTime();
  }
  return 0;
}

