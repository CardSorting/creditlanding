/**
 * Order Notification Job
 * Job processor for asynchronous order notifications
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';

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

export class OrderNotificationJobProcessor extends BaseJobProcessor<OrderNotificationJobData> {
  protected getJobName(): string {
    return 'order notification';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      type: job.data.type,
      orderId: job.data.orderId,
      orderNumber: job.data.orderNumber,
      recipientEmail: job.data.recipientEmail,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<OrderNotificationJobData>): Record<string, any> {
    return {
      type: context.job.data.type,
      orderId: context.job.data.orderId,
    };
  }

  protected shouldRetryOnError(error: unknown, context: JobExecutionContext<OrderNotificationJobData>): boolean {
    // Don't retry for notification failures - they're non-critical
    return false;
  }

  protected async executeJob(context: JobExecutionContext<OrderNotificationJobData>): Promise<void> {
    const { job } = context;
    const { type, orderId, orderNumber, recipientEmail, data } = job.data;

    // Import OrderNotificationService dynamically to avoid circular dependencies
    const { OrderNotificationService } = await this.safeImport('../../../../domains/orders/services/orderNotificationService');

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
  }
}

