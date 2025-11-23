/**
 * Order Post-Creation Job
 * Job processor for asynchronous order post-creation tasks
 * Handles risk analysis, line items creation, fulfillment setup, and status history
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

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

export class OrderPostCreationJobProcessor implements QueueProcessor<OrderPostCreationJobData> {
  async process(job: Job<OrderPostCreationJobData>): Promise<OrderPostCreationJobResult> {
    const { orderId, userId, designSetId, variantType, quantity, tasks } = job.data;

    logger.info('Processing order post-creation job', {
      jobId: job.id,
      orderId,
      userId,
      tasks: Object.keys(tasks).filter(key => tasks[key as keyof typeof tasks]),
    });

    const completedTasks: string[] = [];
    const failedTasks: Array<{ task: string; error: string }> = [];

    // Task 1: Risk Analysis
    if (tasks.riskAnalysis) {
      try {
        const { OrderRiskService } = await import('../../../../domains/orders/services/orderRiskService');
        const pool = (await import('../../../../infrastructure/database/neonDatabase')).neonDatabase.getPool();
        
        if (pool) {
          const orderResult = await pool.query(
            'SELECT * FROM print_orders WHERE id = $1',
            [orderId]
          );
          
          if (orderResult.rows.length > 0) {
            await OrderRiskService.analyzeOrder(orderResult.rows[0]);
            completedTasks.push('riskAnalysis');
            logger.debug('Order risk analysis completed', { orderId, jobId: job.id });
          }
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        failedTasks.push({ task: 'riskAnalysis', error: errorMessage });
        logger.warn('Order risk analysis failed', {
          orderId,
          jobId: job.id,
          error: errorMessage,
        });
      }
    }

    // Task 2: Create Line Items
    if (tasks.lineItems) {
      try {
        const { OrderLineItemsService } = await import('../../../../domains/orders/services/orderLineItemsService');
        await OrderLineItemsService.createLineItems(
          orderId,
          designSetId,
          variantType,
          quantity
        );
        completedTasks.push('lineItems');
        logger.debug('Order line items created', { orderId, jobId: job.id });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        failedTasks.push({ task: 'lineItems', error: errorMessage });
        logger.warn('Order line items creation failed', {
          orderId,
          jobId: job.id,
          error: errorMessage,
        });
      }
    }

    // Task 3: Create Fulfillment Record
    if (tasks.fulfillment) {
      try {
        const pool = (await import('../../../../infrastructure/database/neonDatabase')).neonDatabase.getPool();
        if (pool) {
          await pool.query(
            `INSERT INTO order_fulfillments (order_id, fulfillment_status) VALUES ($1, 'unfulfilled')`,
            [orderId]
          );
          completedTasks.push('fulfillment');
          logger.debug('Order fulfillment record created', { orderId, jobId: job.id });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        failedTasks.push({ task: 'fulfillment', error: errorMessage });
        logger.warn('Order fulfillment record creation failed', {
          orderId,
          jobId: job.id,
          error: errorMessage,
        });
      }
    }

    // Task 4: Create Status History
    if (tasks.statusHistory) {
      try {
        const { OrderStatusHistoryService } = await import('../../../../domains/orders/services/orderStatusHistoryService');
        await OrderStatusHistoryService.createHistory({
          orderId,
          status: 'pending',
          performedBy: userId,
        });
        completedTasks.push('statusHistory');
        logger.debug('Order status history created', { orderId, jobId: job.id });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        failedTasks.push({ task: 'statusHistory', error: errorMessage });
        logger.warn('Order status history creation failed', {
          orderId,
          jobId: job.id,
          error: errorMessage,
        });
      }
    }

    const result: OrderPostCreationJobResult = {
      success: failedTasks.length === 0,
      completedTasks,
      failedTasks,
    };

    logger.info('Order post-creation job completed', {
      jobId: job.id,
      orderId,
      completedTasks: completedTasks.length,
      failedTasks: failedTasks.length,
      duration: job.startedAt
        ? Date.now() - job.startedAt.getTime()
        : undefined,
    });

    // Don't throw errors - these are non-critical tasks
    // Return result with success status
    return result;
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<OrderPostCreationJobData>): Promise<void> {
    logger.error('Order post-creation job timed out', {
      jobId: job.id,
      orderId: job.data.orderId,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<OrderPostCreationJobData>, progress: number): void {
    logger.debug('Order post-creation progress', {
      jobId: job.id,
      orderId: job.data.orderId,
      progress,
    });
  }
}

