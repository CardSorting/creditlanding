/**
 * Credit Batch Operations Job
 * Job processor for asynchronous credit batch operations
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { formatBatchResult } from './utils/JobProcessorHelpers';
import { ServiceNames } from './services/ServiceLocator';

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

export class CreditBatchJobProcessor extends BaseJobProcessor<CreditBatchJobData> {
  protected getJobName(): string {
    return 'credit batch';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      batchId: job.data.batchId,
      userId: job.data.userId,
      operationCount: job.data.operations.length,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<CreditBatchJobData>): Record<string, any> {
    const result = (context as any).result;
    if (result) {
      const stats = formatBatchResult(result.successful || [], result.failed || []);
      return {
        batchId: context.job.data.batchId,
        ...stats,
      };
    }
    return {};
  }

  protected async logJobFailure(context: JobExecutionContext<CreditBatchJobData>, error: unknown): Promise<void> {
    // Call parent implementation
    super.logJobFailure(context, error);

    // For batch operations, log partial results if available
    // This is handled in the parent class logging, but we can add additional context here if needed
  }

  protected async executeJob(context: JobExecutionContext<CreditBatchJobData>): Promise<void> {
    const { job } = context;
    const { operations } = job.data;

    // Get BatchOperations from service locator
    const BatchOperations = this.getService<{ processBatch: (ops: any[]) => Promise<any> }>(ServiceNames.BATCH_OPERATIONS);
    
    // Process the batch
    const result = await BatchOperations.processBatch(operations);

    // Store result in context for logging
    (context as any).result = result;
  }
}

