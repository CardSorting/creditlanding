/**
 * Job Processor Helpers
 * Shared utilities for job processors
 * Centralized helper functions to reduce boilerplate
 */

import { Job } from '../../types';
import logger from '../../../../utils/logger';

/**
 * Job execution options
 */
export interface JobExecutionOptions {
  logStart?: boolean;
  logSuccess?: boolean;
  logFailure?: boolean;
  throwOnError?: boolean;
}

/**
 * Execute a job operation with standardized error handling
 */
export async function executeWithErrorHandling<T>(
  operation: () => Promise<T>,
  jobId: string,
  operationName: string,
  options: JobExecutionOptions = {}
): Promise<T> {
  const {
    logStart = true,
    logSuccess = true,
    logFailure = true,
    throwOnError = true,
  } = options;

  if (logStart) {
    logger.debug(`Starting ${operationName}`, { jobId });
  }

  try {
    const result = await operation();

    if (logSuccess) {
      logger.debug(`${operationName} completed`, { jobId });
    }

    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;

    if (logFailure) {
      logger.error(`${operationName} failed`, {
        jobId,
        error: errorMessage,
        stack: errorStack,
      });
    }

    if (throwOnError) {
      throw error;
    }

    // Return a safe default if not throwing
    return undefined as T;
  }
}

/**
 * Create callback notification payload
 */
export function createCallbackPayload(
  jobId: string,
  status: 'completed' | 'failed',
  data?: any,
  error?: string
): Record<string, any> {
  return {
    jobId,
    status,
    timestamp: new Date().toISOString(),
    ...(data && { data }),
    ...(error && { error }),
  };
}

/**
 * Send callback notification
 */
export async function sendCallback(
  callbackUrl: string,
  payload: Record<string, any>
): Promise<void> {
  try {
    const response = await fetch(callbackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      logger.warn('Callback notification failed', {
        callbackUrl,
        status: response.status,
      });
    }
  } catch (error) {
    logger.warn('Failed to send callback notification', {
      callbackUrl,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * Extract job metadata for logging
 */
export function extractJobMetadata<T>(job: Job<T>): Record<string, any> {
  return {
    jobId: job.id,
    jobType: job.type,
    attempts: job.attempts,
    maxAttempts: job.maxAttempts,
    priority: job.priority,
    createdAt: job.createdAt,
    ...(job.startedAt && { startedAt: job.startedAt }),
    ...(job.scheduledAt && { scheduledAt: job.scheduledAt }),
    ...(job.tags && { tags: job.tags }),
  };
}

/**
 * Calculate and format duration
 */
export function formatDuration(startTime: number): number {
  return Date.now() - startTime;
}

/**
 * Safe error extraction
 */
export function extractError(error: unknown): { message: string; stack?: string } {
  if (error instanceof Error) {
    return {
      message: error.message,
      stack: error.stack,
    };
  }
  return {
    message: String(error),
  };
}

/**
 * Batch operation result formatter
 */
export function formatBatchResult<T>(
  successful: Array<{ operationId: string; result: T }>,
  failed: Array<{ operationId: string; error: string }>
): {
  total: number;
  successCount: number;
  failureCount: number;
  successRate: number;
} {
  const total = successful.length + failed.length;
  const successCount = successful.length;
  const failureCount = failed.length;
  const successRate = total > 0 ? (successCount / total) * 100 : 0;

  return {
    total,
    successCount,
    failureCount,
    successRate: Math.round(successRate * 100) / 100,
  };
}

