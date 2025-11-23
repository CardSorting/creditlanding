/**
 * Credit Batch Operations Job
 * Job processor for asynchronous credit batch operations
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export interface CreditBatchJobData {
  operations: Array<{
    id: string;
    type: 'grant' | 'purchase' | 'transfer' | 'refund';
    options: any;
  }>;
  batchId?: string;
  userId?: string; // User who initiated the batch
}

export interface CreditBatchJobResult {
  successful: Array<{ operationId: string; result: any }>;
  failed: Array<{ operationId: string; error: string }>;
  total: number;
  successCount: number;
  failureCount: number;
}

export class CreditBatchJobProcessor implements QueueProcessor<CreditBatchJobData> {
  async process(job: Job<CreditBatchJobData>): Promise<void> {
    const { operations, batchId, userId } = job.data;

    logger.info('Processing credit batch job', {
      jobId: job.id,
      batchId,
      userId,
      operationCount: operations.length,
    });

    try {
      // Import BatchOperations dynamically to avoid circular dependencies
      const { BatchOperations } = await import('../../../../domains/credits/services/batchOperations');
      
      // Process the batch
      const result = await BatchOperations.processBatch(operations);

      logger.info('Credit batch job completed', {
        jobId: job.id,
        batchId,
        userId,
        total: result.total,
        successCount: result.successCount,
        failureCount: result.failureCount,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });

      // Result is logged, no need to return it
    } catch (error) {
      logger.error('Credit batch job failed', {
        jobId: job.id,
        batchId,
        userId,
        operationCount: operations.length,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      // For batch operations, log partial results if available
      if (error instanceof Error && error.message.includes('Batch operation failed')) {
        logger.warn('Credit batch job partial failure', {
          jobId: job.id,
          batchId,
          totalOperations: operations.length,
          error: error.message,
        });
      }

      throw error; // Re-throw to trigger retry logic for unexpected errors
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<CreditBatchJobData>): Promise<void> {
    logger.error('Credit batch job timed out', {
      jobId: job.id,
      batchId: job.data.batchId,
      operationCount: job.data.operations.length,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<CreditBatchJobData>, progress: number): void {
    logger.debug('Credit batch progress', {
      jobId: job.id,
      batchId: job.data.batchId,
      progress,
    });
  }
}

