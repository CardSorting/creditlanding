/**
 * Type Guards
 * Centralized type checking utilities
 * Provides type-safe runtime checks following TypeScript best practices
 */

import { Job, JobStatus, QueueProcessor } from '../types';

/**
 * Type guard: Check if job is in pending state
 */
export function isPendingJob(job: Job): job is Job & { status: JobStatus.PENDING } {
  return job.status === JobStatus.PENDING;
}

/**
 * Type guard: Check if job is in processing state
 */
export function isProcessingJob(job: Job): job is Job & { status: JobStatus.PROCESSING; startedAt: Date } {
  return job.status === JobStatus.PROCESSING && !!job.startedAt;
}

/**
 * Type guard: Check if job is in completed state
 */
export function isCompletedJob(job: Job): job is Job & { status: JobStatus.COMPLETED; completedAt: Date } {
  return job.status === JobStatus.COMPLETED && !!job.completedAt;
}

/**
 * Type guard: Check if job is in failed state
 */
export function isFailedJob(job: Job): job is Job & { status: JobStatus.FAILED; failedAt: Date; error: string } {
  return job.status === JobStatus.FAILED && !!job.failedAt && !!job.error;
}

/**
 * Type guard: Check if job is in timeout state
 */
export function isTimeoutJob(job: Job): job is Job & { status: JobStatus.TIMEOUT; timeoutAt: Date; error: string } {
  return job.status === JobStatus.TIMEOUT && !!job.timeoutAt && !!job.error;
}

/**
 * Type guard: Check if job is in retrying state
 */
export function isRetryingJob(job: Job): job is Job & { status: JobStatus.RETRYING } {
  return job.status === JobStatus.RETRYING;
}

/**
 * Type guard: Check if job is in cancelled state
 */
export function isCancelledJob(job: Job): job is Job & { status: JobStatus.CANCELLED } {
  return job.status === JobStatus.CANCELLED;
}

/**
 * Type guard: Check if job is in a terminal state
 */
export function isTerminalJob(job: Job): boolean {
  return job.status === JobStatus.COMPLETED || job.status === JobStatus.CANCELLED;
}

/**
 * Type guard: Check if job is in an error state
 */
export function isErrorJob(job: Job): boolean {
  return job.status === JobStatus.FAILED || job.status === JobStatus.TIMEOUT;
}

/**
 * Type guard: Check if job can be processed
 */
export function isProcessableJob(job: Job): boolean {
  return job.status === JobStatus.PENDING || job.status === JobStatus.RETRYING;
}

/**
 * Type guard: Check if processor has onTimeout handler
 */
export function hasTimeoutHandler(processor: QueueProcessor): processor is QueueProcessor & { onTimeout: (job: Job) => void | Promise<void> } {
  return typeof processor.onTimeout === 'function';
}

/**
 * Type guard: Check if processor has onProgress handler
 */
export function hasProgressHandler(processor: QueueProcessor): processor is QueueProcessor & { onProgress: (job: Job, progress: number) => void | Promise<void> } {
  return typeof processor.onProgress === 'function';
}

