/**
 * Job Validator
 * Centralized validation logic for jobs
 * Ensures data integrity and prevents invalid operations
 */

import { Job, JobStatus } from '../types';
import { ERROR_MESSAGES } from '../config/QueueConfig';

/**
 * Validate that a job can be processed
 */
export function canProcessJob<T>(job: Job<T>, processorExists: boolean): {
  valid: boolean;
  error?: string;
} {
  if (!processorExists) {
    return {
      valid: false,
      error: ERROR_MESSAGES.NO_PROCESSOR(job.type),
    };
  }

  if (job.status !== JobStatus.PENDING && job.status !== JobStatus.RETRYING) {
    return {
      valid: false,
      error: `Job ${job.id} is not in a processable state. Current status: ${job.status}`,
    };
  }

  return { valid: true };
}

/**
 * Validate that a job is scheduled for the future
 */
export function isScheduledForFuture(job: Job): boolean {
  return !!(
    job.scheduledAt &&
    job.scheduledAt.getTime() > Date.now()
  );
}

/**
 * Validate that a job can be retried
 */
export function canRetryJob<T>(job: Job<T>): boolean {
  return job.attempts < job.maxAttempts;
}

