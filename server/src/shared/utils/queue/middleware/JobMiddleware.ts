/**
 * Job Middleware
 * Pre/post processing hooks for jobs
 * Following Express.js middleware pattern
 */

import { Job, JobMiddleware as IJobMiddleware } from '../types';
import logger from '../../logger';

export class JobMiddlewareChain<T = any> {
  private middlewares: IJobMiddleware<T>[] = [];

  /**
   * Add middleware to chain
   */
  use(middleware: IJobMiddleware<T>): this {
    this.middlewares.push(middleware);
    return this;
  }

  /**
   * Execute before hooks
   */
  async executeBefore(job: Job<T>): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.beforeProcess) {
        try {
          await middleware.beforeProcess(job);
        } catch (error) {
          logger.error('Middleware beforeProcess error', {
            jobId: job.id,
            error: error instanceof Error ? error.message : String(error),
          });
          throw error;
        }
      }
    }
  }

  /**
   * Execute after hooks
   */
  async executeAfter(job: Job<T>, result?: any, error?: Error): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.afterProcess) {
        try {
          await middleware.afterProcess(job, result, error);
        } catch (err) {
          logger.error('Middleware afterProcess error', {
            jobId: job.id,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
  }

  /**
   * Execute error hooks
   */
  async executeOnError(job: Job<T>, error: Error): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.onError) {
        try {
          await middleware.onError(job, error);
        } catch (err) {
          logger.error('Middleware onError error', {
            jobId: job.id,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
  }
}

/**
 * Built-in middleware
 */

/**
 * Logging middleware - logs job lifecycle
 */
export const loggingMiddleware = <T = any>(): IJobMiddleware<T> => ({
  beforeProcess: async (job: Job<T>) => {
    logger.info('Job processing started', {
      jobId: job.id,
      type: job.type,
      priority: job.priority,
      attempt: job.attempts,
    });
  },
  afterProcess: async (job: Job<T>, result?: any, error?: Error) => {
    if (error) {
      logger.error('Job processing failed', {
        jobId: job.id,
        type: job.type,
        error: error.message,
      });
    } else {
      logger.info('Job processing completed', {
        jobId: job.id,
        type: job.type,
        duration: job.startedAt && job.completedAt
          ? job.completedAt.getTime() - job.startedAt.getTime()
          : undefined,
      });
    }
  },
});

/**
 * Timing middleware - tracks processing time
 */
export const timingMiddleware = <T = any>(): IJobMiddleware<T> => {
  const timings = new Map<string, number>();

  return {
    beforeProcess: async (job: Job<T>) => {
      timings.set(job.id, Date.now());
    },
    afterProcess: async (job: Job<T>) => {
      const startTime = timings.get(job.id);
      if (startTime) {
        const duration = Date.now() - startTime;
        logger.debug('Job processing duration', {
          jobId: job.id,
          duration,
        });
        timings.delete(job.id);
      }
    },
  };
};

/**
 * Validation middleware - validates job data
 */
export const validationMiddleware = <T = any>(
  validator: (data: T) => boolean | Promise<boolean>
): IJobMiddleware<T> => ({
  beforeProcess: async (job: Job<T>) => {
    const isValid = await validator(job.data);
    if (!isValid) {
      throw new Error(`Job data validation failed for job ${job.id}`);
    }
  },
});

/**
 * Retry tracking middleware - tracks retry patterns
 */
export const retryTrackingMiddleware = <T = any>(): IJobMiddleware<T> => ({
  onError: async (job: Job<T>, error: Error) => {
    logger.warn('Job retry tracking', {
      jobId: job.id,
      type: job.type,
      attempt: job.attempts,
      maxAttempts: job.maxAttempts,
      error: error.message,
    });
  },
});

