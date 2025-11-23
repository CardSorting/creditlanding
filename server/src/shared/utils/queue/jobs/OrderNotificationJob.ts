/**
 * Order Notification Job
 * Job processor for asynchronous order notifications
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export interface OrderNotificationJobData {
  type: 'order_confirmation' | 'order_shipped' | 'order_delivered' | 'order_cancelled' | 'order_refunded';
  orderId: string;
  orderNumber: string;
  userId: string;
  recipientEmail: string;
  data: Record<string, any>;
}

export interface OrderNotificationJobResult {
  success: boolean;
  notificationId?: string;
}

export class OrderNotificationJobProcessor implements QueueProcessor<OrderNotificationJobData> {
  async process(job: Job<OrderNotificationJobData>): Promise<OrderNotificationJobResult> {
    const { type, orderId, orderNumber, recipientEmail, data } = job.data;

    logger.info('Processing order notification job', {
      jobId: job.id,
      type,
      orderId,
      orderNumber,
      recipientEmail,
    });

    try {
      // Import OrderNotificationService dynamically to avoid circular dependencies
      const { OrderNotificationService } = await import('../../../../domains/orders/services/orderNotificationService');

      // Send notification
      await OrderNotificationService.sendNotification(type, {
        order: {
          id: orderId,
          order_number: orderNumber,
          shipping_email: recipientEmail,
          ...data.order,
        },
        ...data,
      });

      logger.info('Order notification job completed', {
        jobId: job.id,
        type,
        orderId,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });

      return {
        success: true,
      };
    } catch (error) {
      logger.error('Order notification job failed', {
        jobId: job.id,
        type,
        orderId,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      // Don't throw for notification failures - they're non-critical
      // But we still want to track them
      return {
        success: false,
      };
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<OrderNotificationJobData>): Promise<void> {
    logger.error('Order notification job timed out', {
      jobId: job.id,
      type: job.data.type,
      orderId: job.data.orderId,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<OrderNotificationJobData>, progress: number): void {
    logger.debug('Order notification progress', {
      jobId: job.id,
      type: job.data.type,
      progress,
    });
  }
}

