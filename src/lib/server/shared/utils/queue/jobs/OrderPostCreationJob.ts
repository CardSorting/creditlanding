/**
 * Order Post-Creation Job
 * Job processor for asynchronous order post-creation tasks
 * Handles risk analysis, line items creation, fulfillment setup, and status history
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { executeWithErrorHandling } from './utils/JobProcessorHelpers';
import logger from '../../../../utils/logger';

export interface OrderPostCreationJobData {
  orderId: string;
  userId: string;
  designSetId: string;
  variantType: string;
  quantity: number;
  tasks: {
    riskAnalysis?: boolean;
    lineItems?: boolean;
    fulfillment?: boolean;
    statusHistory?: boolean;
  };
}

export interface OrderPostCreationJobResult {
  success: boolean;
  completedTasks: string[];
  failedTasks: Array<{ task: string; error: string }>;
}

export class OrderPostCreationJobProcessor extends BaseJobProcessor<OrderPostCreationJobData> {
  protected getJobName(): string {
    return 'order post-creation';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    const activeTasks = Object.keys(job.data.tasks).filter(
      key => job.data.tasks[key as keyof typeof job.data.tasks]
    );
    return {
      orderId: job.data.orderId,
      userId: job.data.userId,
      tasks: activeTasks,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<OrderPostCreationJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      orderId: context.job.data.orderId,
      success: result?.success,
      completedTasks: result?.completedTasks?.length || 0,
      failedTasks: result?.failedTasks?.length || 0,
    };
  }

  protected shouldRetryOnError(error: unknown, context: JobExecutionContext<OrderPostCreationJobData>): boolean {
    // Don't retry - these are non-critical tasks
    return false;
  }

  protected async executeJob(context: JobExecutionContext<OrderPostCreationJobData>): Promise<void> {
    const { job } = context;
    const { orderId, userId, designSetId, variantType, quantity, tasks } = job.data;

    const completedTasks: string[] = [];
    const failedTasks: Array<{ task: string; error: string }> = [];

    // Task 1: Risk Analysis
    if (tasks.riskAnalysis) {
      await executeWithErrorHandling(
        async () => {
          const { OrderRiskService } = await this.safeImport('../../../../domains/orders/services/orderRiskService');
          const { neonDatabase } = await this.safeImport('../../../../infrastructure/database/neonDatabase');
          const pool = neonDatabase.getPool();
          
          if (pool) {
            const orderResult = await pool.query(
              'SELECT * FROM print_orders WHERE id = $1',
              [orderId]
            );
            
            if (orderResult.rows.length > 0) {
              await OrderRiskService.analyzeOrder(orderResult.rows[0]);
            }
          }
        },
        job.id,
        'risk analysis',
        { throwOnError: false }
      ).then(() => completedTasks.push('riskAnalysis'))
       .catch((error) => {
         failedTasks.push({ task: 'riskAnalysis', error: this.extractErrorInfo(error).message });
       });
    }

    // Task 2: Create Line Items
    if (tasks.lineItems) {
      await executeWithErrorHandling(
        async () => {
          const { OrderLineItemsService } = await this.safeImport('../../../../domains/orders/services/orderLineItemsService');
          await OrderLineItemsService.createLineItems(
            orderId,
            designSetId,
            variantType,
            quantity
          );
        },
        job.id,
        'line items creation',
        { throwOnError: false }
      ).then(() => completedTasks.push('lineItems'))
       .catch((error) => {
         failedTasks.push({ task: 'lineItems', error: this.extractErrorInfo(error).message });
       });
    }

    // Task 3: Create Fulfillment Record
    if (tasks.fulfillment) {
      await executeWithErrorHandling(
        async () => {
          const { neonDatabase } = await this.safeImport('../../../../infrastructure/database/neonDatabase');
          const pool = neonDatabase.getPool();
          if (pool) {
            await pool.query(
              `INSERT INTO order_fulfillments (order_id, fulfillment_status) VALUES ($1, 'unfulfilled')`,
              [orderId]
            );
          }
        },
        job.id,
        'fulfillment record creation',
        { throwOnError: false }
      ).then(() => completedTasks.push('fulfillment'))
       .catch((error) => {
         failedTasks.push({ task: 'fulfillment', error: this.extractErrorInfo(error).message });
       });
    }

    // Task 4: Create Status History
    if (tasks.statusHistory) {
      await executeWithErrorHandling(
        async () => {
          const { OrderStatusHistoryService } = await this.safeImport('../../../../domains/orders/services/orderStatusHistoryService');
          await OrderStatusHistoryService.createHistory({
            orderId,
            status: 'pending',
            performedBy: userId,
          });
        },
        job.id,
        'status history creation',
        { throwOnError: false }
      ).then(() => completedTasks.push('statusHistory'))
       .catch((error) => {
         failedTasks.push({ task: 'statusHistory', error: this.extractErrorInfo(error).message });
       });
    }

    // Store result in context for logging
    (context as any).result = {
      success: failedTasks.length === 0,
      completedTasks,
      failedTasks,
    };
  }
}

