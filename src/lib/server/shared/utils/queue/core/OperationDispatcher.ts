/**
 * Operation Dispatcher
 * Unified operation dispatcher for queue operations
 * Centralizes operation routing and reduces boilerplate
 * 
 * Architecture: Command pattern with dispatcher for operation centralization
 * Benefits: Single source of truth for operations, easier to extend, consistent handling
 */

import { Job, JobStatus } from '../types';
import { QueueContext } from './QueueContext';
import { OperationRegistry } from './OperationRegistry';
import { JobStateMachine } from './JobStateMachine';
import logger from '../../logger';

/**
 * Operation result
 */
export interface OperationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Operation context
 */
export interface OperationContext<T = any> {
  job?: Job<T>;
  jobId?: string;
  type?: string;
  [key: string]: any;
}

/**
 * Operation Dispatcher
 * Centralized dispatcher for all queue operations
 * Provides unified interface for operation execution
 */
export class OperationDispatcher<T = any> {
  constructor(private readonly context: QueueContext<T>) {}

  /**
   * Execute a job operation with validation and error handling
   */
  async executeOperation(
    operation: string,
    context: OperationContext<T>
  ): Promise<OperationResult> {
    try {
      // Validate context
      const validation = this.validateContext(operation, context);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error,
        };
      }

      // Route to appropriate handler
      const handler = this.getHandler(operation);
      if (!handler) {
        return {
          success: false,
          error: `Unknown operation: ${operation}`,
        };
      }

      // Execute handler
      const result = await handler(context);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      logger.error(`Error executing operation: ${operation}`, {
        context,
        error: error instanceof Error ? error.message : String(error),
      });
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Validate operation context
   */
  private validateContext(
    operation: string,
    context: OperationContext<T>
  ): { valid: boolean; error?: string } {
    // Common validations
    if (operation.includes('Job') && !context.job && !context.jobId) {
      return {
        valid: false,
        error: `Operation ${operation} requires job or jobId`,
      };
    }

    if (context.jobId) {
      const job = this.context.state.getJob(context.jobId);
      if (!job) {
        return {
          valid: false,
          error: `Job ${context.jobId} not found`,
        };
      }
      context.job = job;
    }

    return { valid: true };
  }

  /**
   * Get operation handler
   */
  private getHandler(
    operation: string
  ): ((context: OperationContext<T>) => Promise<any>) | null {
    const handlers: Record<string, (context: OperationContext<T>) => Promise<any>> = {
      // Job lifecycle operations
      startJob: async (ctx) => {
        if (!ctx.job) throw new Error('Job required');
        const processor = this.context.state.processors.get(ctx.job.type);
        if (!processor) throw new Error(`No processor for type: ${ctx.job.type}`);
        this.context.lifecycle.startJob(ctx.job, processor);
        return { jobId: ctx.job.id };
      },

      completeJob: async (ctx) => {
        if (!ctx.job) throw new Error('Job required');
        this.context.lifecycle.completeJob(ctx.job, ctx.result);
        return { jobId: ctx.job.id };
      },

      failJob: async (ctx) => {
        if (!ctx.job) throw new Error('Job required');
        const shouldRetry = ctx.job.attempts < ctx.job.maxAttempts;
        this.context.lifecycle.failJob(ctx.job, ctx.error || 'Unknown error', shouldRetry);
        return { jobId: ctx.job.id, shouldRetry };
      },

      timeoutJob: async (ctx) => {
        if (!ctx.job) throw new Error('Job required');
        this.context.lifecycle.timeoutJob(ctx.job, ctx.timeout || this.context.options.defaultTimeout);
        return { jobId: ctx.job.id };
      },

      cancelJob: async (ctx) => {
        if (!ctx.job) throw new Error('Job required');
        const cancelled = this.context.lifecycle.cancelJob(ctx.job);
        return { jobId: ctx.job.id, cancelled };
      },

      // Job management operations
      addJob: async (ctx) => {
        if (!ctx.type || !ctx.data) throw new Error('Type and data required');
        const jobId = await this.context.management.addJob(
          ctx.type,
          ctx.data,
          ctx.options,
          this.context.options
        );
        return { jobId };
      },

      // Queue operations
      processJobs: async () => {
        await this.context.processing.processJobs();
        return { processed: true };
      },

      pauseQueue: async () => {
        this.context.state.isPaused = true;
        this.context.events.emitQueuePaused();
        return { paused: true };
      },

      resumeQueue: async () => {
        this.context.state.isPaused = false;
        this.context.events.emitQueueResumed();
        return { resumed: true };
      },
    };

    return handlers[operation] || null;
  }

  /**
   * Check if job can be processed
   */
  canProcessJob(job: Job<T>): boolean {
    return OperationRegistry.canProcess(job) && 
           this.context.state.processors.has(job.type);
  }

  /**
   * Check if job is in terminal state
   */
  isTerminalJob(job: Job<T>): boolean {
    return OperationRegistry.isTerminal(job);
  }

  /**
   * Check if job is in error state
   */
  isErrorJob(job: Job<T>): boolean {
    return OperationRegistry.isErrorState(job);
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): JobStatus | null {
    const job = this.context.state.getJob(jobId);
    return job?.status || null;
  }
}

