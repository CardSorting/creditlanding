/**
 * Base Job Processor
 * Modern, type-safe base class for all job processors
 * 
 * Architecture: Template method pattern with dependency injection
 * Benefits: DRY, type safety, centralized error handling, unified logging
 */

import { Job } from '../types';
import logger from '../../../../utils/logger';
import { ServiceLocator, ServiceNames } from './services/ServiceLocator';
import { ErrorHandler } from './errors/ErrorHandler';
import { JobValidator, type ValidatorConfig } from './validation/JobValidator';

/**
 * Job execution context with result storage
 */
export interface JobExecutionContext<T = any> {
  readonly job: Job<T>;
  readonly startTime: number;
  readonly jobName: string;
  result?: any; // Store job result here for logging
}

/**
 * Job result metadata for logging
 */
export interface JobResultMetadata {
  duration?: number;
  [key: string]: any;
}

/**
 * Job processor error types
 */
export class JobProcessorError extends Error {
  constructor(
    message: string,
    public readonly jobId: string,
    public readonly retryable: boolean = true,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'JobProcessorError';
  }
}

export class JobValidationError extends JobProcessorError {
  constructor(message: string, jobId: string, cause?: unknown) {
    super(message, jobId, false, cause);
    this.name = 'JobValidationError';
  }
}

export class JobTimeoutError extends JobProcessorError {
  constructor(message: string, jobId: string) {
    super(message, jobId, true);
    this.name = 'JobTimeoutError';
  }
}

/**
 * Base Job Processor
 * Abstract base class providing common functionality for all job processors
 * Implements template method pattern for consistent job processing behavior
 */
export abstract class BaseJobProcessor<T = any> {
  /**
   * Get job processor name for logging (required)
   */
  protected abstract getJobName(): string;

  /**
   * Execute the job logic (required)
   */
  protected abstract executeJob(context: JobExecutionContext<T>): Promise<void>;

  /**
   * Get validation configuration (optional)
   * Override to add job data validation
   */
  protected getValidationConfig(): ValidatorConfig<T> | undefined {
    return undefined;
  }

  /**
   * Get additional metadata for logging (optional)
   */
  protected getJobMetadata(job: Job<T>): Record<string, any> {
    return {};
  }

  /**
   * Get additional result metadata for logging (optional)
   */
  protected getResultMetadata(context: JobExecutionContext<T>): JobResultMetadata {
    return {};
  }

  /**
   * Determine if job should retry on error (optional)
   */
  protected shouldRetryOnError(error: unknown, context: JobExecutionContext<T>): boolean {
    // Don't retry validation errors
    if (error instanceof JobValidationError) {
      return false;
    }
    // Default: retry on all other errors
    return true;
  }

  /**
   * Main process method - template method pattern
   * Handles common concerns: validation, logging, timing, error handling
   * Returns the result stored in context.result for queue completion tracking
   */
  async process(job: Job<T>): Promise<any> {
    const jobName = this.getJobName();
    const startTime = Date.now();
    const context: JobExecutionContext<T> = {
      job,
      startTime,
      jobName,
    };

    // Validate job data if validation config is provided
    const validationConfig = this.getValidationConfig();
    if (validationConfig) {
      JobValidator.validate(job, validationConfig);
    }

    this.logJobStart(context);

    try {
      await this.executeJob(context);
      this.logJobSuccess(context);
      
      // Return the result stored in context for queue system to track
      return (context as any).result;
    } catch (error) {
      // Use centralized error handler
      const errorHandling = await ErrorHandler.handle(error, {
        jobId: job.id,
        operation: jobName,
        jobName,
      });

      this.logJobFailure(context, error);
      
      // Determine if should retry based on error handler
      const shouldRetry = errorHandling.shouldRetry && this.shouldRetryOnError(error, context);
      
      if (shouldRetry) {
        throw error;
      }
      
      // If not retryable, wrap in JobProcessorError if not already
      throw error instanceof JobProcessorError 
        ? error 
        : new JobProcessorError(
            error instanceof Error ? error.message : String(error),
            job.id,
            false,
            error
          );
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<T>): Promise<void> {
    const jobName = this.getJobName();
    logger.error(`${jobName} job timed out`, {
      jobId: job.id,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<T>, progress: number): void {
    const jobName = this.getJobName();
    logger.debug(`${jobName} progress`, {
      jobId: job.id,
      progress,
    });
  }

  /**
   * Get service from service locator
   */
  protected getService<T>(serviceName: string): T {
    return ServiceLocator.get<T>(serviceName);
  }

  /**
   * Get optional service from service locator
   */
  protected getOptionalService<T>(serviceName: string): T | undefined {
    return ServiceLocator.getOptional<T>(serviceName);
  }

  /**
   * Log job start
   */
  protected logJobStart(context: JobExecutionContext<T>): void {
    const { job, jobName } = context;
    const metadata = this.getJobMetadata(job);

    logger.info(`Processing ${jobName} job`, {
      jobId: job.id,
      ...metadata,
    });
  }

  /**
   * Log job success
   */
  protected logJobSuccess(context: JobExecutionContext<T>): void {
    const { job, startTime, jobName } = context;
    const duration = this.calculateDuration(startTime);
    const resultMetadata = this.getResultMetadata(context);

    logger.info(`${jobName} job completed`, {
      jobId: job.id,
      duration,
      ...resultMetadata,
    });
  }

  /**
   * Log job failure
   */
  protected logJobFailure(context: JobExecutionContext<T>, error: unknown): void {
    const { job, startTime, jobName } = context;
    const duration = this.calculateDuration(startTime);
    const errorInfo = this.extractErrorInfo(error);

    logger.error(`${jobName} job failed`, {
      jobId: job.id,
      attempt: job.attempts,
      maxAttempts: job.maxAttempts,
      duration,
      ...errorInfo,
      retryable: error instanceof JobProcessorError ? error.retryable : true,
    });
  }

  /**
   * Calculate job duration
   */
  protected calculateDuration(startTime: number): number {
    return Date.now() - startTime;
  }

  /**
   * Extract error information
   */
  protected extractErrorInfo(error: unknown): { message: string; stack?: string; cause?: unknown } {
    if (error instanceof Error) {
      return {
        message: error.message,
        stack: error.stack,
        cause: error instanceof JobProcessorError ? error.cause : undefined,
      };
    }
    return {
      message: String(error),
    };
  }

  /**
   * Create a validation error
   */
  protected createValidationError(message: string, jobId: string, cause?: unknown): JobValidationError {
    return new JobValidationError(message, jobId, cause);
  }

  /**
   * Create a timeout error
   */
  protected createTimeoutError(message: string, jobId: string): JobTimeoutError {
    return new JobTimeoutError(message, jobId);
  }

  /**
   * Validate job data (can be overridden)
   */
  protected validateJobData(data: T): void {
    if (!data) {
      throw this.createValidationError('Job data is required', 'unknown');
    }
  }
}
