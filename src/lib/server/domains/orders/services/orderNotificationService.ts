/**
 * Order Notification Service
 * Manages order notifications and email templates (inspired by Shopify)
 */

import logger from '../../../shared/utils/logger';
import { PrintOrder, OrderStatus } from '../types';
import { emitDomainEvent, DomainEventType } from '../../../shared/events/event-emitter';

export type NotificationType =
  | 'order_confirmation'
  | 'order_status_update'
  | 'order_shipped'
  | 'order_delivered'
  | 'order_cancelled'
  | 'return_requested'
  | 'return_approved'
  | 'return_refunded';

export interface NotificationTemplate {
  type: NotificationType;
  subject: string;
  body: string;
  htmlBody?: string;
}

export interface NotificationData {
  order: PrintOrder;
  status?: OrderStatus;
  trackingNumber?: string;
  returnId?: string;
  [key: string]: any;
}

export class OrderNotificationService {
  /**
   * Send order notification (queued)
   */
  static async sendNotification(
    type: NotificationType,
    data: NotificationData
  ): Promise<void> {
    try {
      // Queue notification for asynchronous processing
      const { QueueManager } = await import('../../../shared/utils/queue');
      const queue = QueueManager.getQueue<import('../../../shared/utils/queue/jobs/OrderNotificationJob').OrderNotificationJobData>('order-notifications');
      
      // Map notification types
      const queueType = type === 'order_confirmation' ? 'order_confirmation' :
                       type === 'order_shipped' ? 'order_shipped' :
                       type === 'order_delivered' ? 'order_delivered' :
                       type === 'order_cancelled' ? 'order_cancelled' :
                       type === 'return_refunded' ? 'order_refunded' :
                       'order_confirmation'; // Default

      await queue.add('order-notification', {
        type: queueType,
        orderId: data.order.id,
        orderNumber: data.order.order_number || data.order.id.slice(0, 8),
        userId: data.order.user_id,
        recipientEmail: data.order.shipping_email,
        data: {
          order: data.order,
          status: data.status,
          trackingNumber: data.trackingNumber,
          returnId: data.returnId,
          ...data,
        },
      }, {
        maxAttempts: 2, // Fewer retries for notifications
        retryDelay: 3000, // 3 seconds between retries
        retryBackoff: true,
        defaultTimeout: 15000, // 15 seconds timeout
        priority: 0, // Low priority - notifications are non-critical
        tags: ['notification', type, `order-${data.order.id}`],
      });

      logger.debug('Order notification queued', {
        type,
        orderId: data.order.id,
        orderNumber: data.order.order_number,
      });

      // Emit notification event for potential webhook/email service integration
      emitDomainEvent(DomainEventType.ORDER_UPDATED, {
        orderId: data.order.id,
        notificationType: type,
        data,
      });
    } catch (error: any) {
      logger.error('Failed to queue notification', {
        error: error?.message,
        stack: error?.stack,
        type,
        orderId: data.order.id,
      });
      // Don't throw - notifications are non-critical
    }
  }

  /**
   * Get notification template
   */
  private static getTemplate(type: NotificationType, data: NotificationData): NotificationTemplate {
    const order = data.order;
    const orderNumber = order.order_number || order.id.slice(0, 8);

    switch (type) {
      case 'order_confirmation':
        return {
          type,
          subject: `Order Confirmation - ${orderNumber}`,
          body: `Thank you for your order!\n\nOrder Number: ${orderNumber}\nStatus: ${order.status}\n\nWe've received your order and will process it shortly.`,
          htmlBody: this.getHtmlTemplate('Order Confirmation', orderNumber, order.status),
        };

      case 'order_status_update':
        return {
          type,
          subject: `Order Update - ${orderNumber}`,
          body: `Your order status has been updated.\n\nOrder Number: ${orderNumber}\nNew Status: ${data.status}\n\nThank you for your patience.`,
          htmlBody: this.getHtmlTemplate('Order Status Update', orderNumber, data.status || order.status),
        };

      case 'order_shipped':
        return {
          type,
          subject: `Your Order Has Shipped - ${orderNumber}`,
          body: `Great news! Your order has been shipped.\n\nOrder Number: ${orderNumber}\nTracking Number: ${data.trackingNumber || 'N/A'}\n\nYou can track your order using the tracking number above.`,
          htmlBody: this.getHtmlTemplate('Order Shipped', orderNumber, 'shipped', data.trackingNumber),
        };

      case 'order_delivered':
        return {
          type,
          subject: `Order Delivered - ${orderNumber}`,
          body: `Your order has been delivered!\n\nOrder Number: ${orderNumber}\n\nWe hope you love your purchase. Thank you for shopping with us!`,
          htmlBody: this.getHtmlTemplate('Order Delivered', orderNumber, 'delivered'),
        };

      case 'order_cancelled':
        return {
          type,
          subject: `Order Cancelled - ${orderNumber}`,
          body: `Your order has been cancelled.\n\nOrder Number: ${orderNumber}\n\nIf you have any questions, please contact our support team.`,
          htmlBody: this.getHtmlTemplate('Order Cancelled', orderNumber, 'cancelled'),
        };

      case 'return_requested':
        return {
          type,
          subject: `Return Request Received - ${orderNumber}`,
          body: `We've received your return request.\n\nOrder Number: ${orderNumber}\nReturn ID: ${data.returnId}\n\nWe'll review your request and get back to you soon.`,
          htmlBody: this.getHtmlTemplate('Return Requested', orderNumber, 'return_requested'),
        };

      case 'return_approved':
        return {
          type,
          subject: `Return Approved - ${orderNumber}`,
          body: `Your return request has been approved.\n\nOrder Number: ${orderNumber}\nReturn ID: ${data.returnId}\n\nPlease ship the item back using the provided return label.`,
          htmlBody: this.getHtmlTemplate('Return Approved', orderNumber, 'return_approved'),
        };

      case 'return_refunded':
        return {
          type,
          subject: `Refund Processed - ${orderNumber}`,
          body: `Your refund has been processed.\n\nOrder Number: ${orderNumber}\nReturn ID: ${data.returnId}\nRefund Amount: $${data.refundAmount || 0}\n\nThe refund will appear in your account within 5-10 business days.`,
          htmlBody: this.getHtmlTemplate('Refund Processed', orderNumber, 'refunded', undefined, data.refundAmount),
        };

      default:
        return {
          type,
          subject: `Order Update - ${orderNumber}`,
          body: `Your order has been updated.\n\nOrder Number: ${orderNumber}`,
          htmlBody: this.getHtmlTemplate('Order Update', orderNumber, order.status),
        };
    }
  }

  /**
   * Get HTML email template
   */
  private static getHtmlTemplate(
    title: string,
    orderNumber: string,
    status?: string,
    trackingNumber?: string,
    refundAmount?: number
  ): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">${title}</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px;">Order Number: <strong>${orderNumber}</strong></p>
          ${status ? `<p style="font-size: 16px;">Status: <strong>${status}</strong></p>` : ''}
          ${trackingNumber ? `<p style="font-size: 16px;">Tracking Number: <strong>${trackingNumber}</strong></p>` : ''}
          ${refundAmount !== undefined ? `<p style="font-size: 16px;">Refund Amount: <strong>$${refundAmount}</strong></p>` : ''}
          <p style="margin-top: 30px; font-size: 14px; color: #666;">
            Thank you for your business!
          </p>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send order confirmation
   */
  static async sendOrderConfirmation(order: PrintOrder): Promise<void> {
    await this.sendNotification('order_confirmation', { order });
  }

  /**
   * Send status update
   */
  static async sendStatusUpdate(order: PrintOrder, newStatus: OrderStatus): Promise<void> {
    await this.sendNotification('order_status_update', { order, status: newStatus });
  }

  /**
   * Send shipping notification
   */
  static async sendShippingNotification(order: PrintOrder, trackingNumber: string): Promise<void> {
    await this.sendNotification('order_shipped', { order, trackingNumber });
  }

  /**
   * Send delivery notification
   */
  static async sendDeliveryNotification(order: PrintOrder): Promise<void> {
    await this.sendNotification('order_delivered', { order });
  }

  /**
   * Send cancellation notification
   */
  static async sendCancellationNotification(order: PrintOrder): Promise<void> {
    await this.sendNotification('order_cancelled', { order });
  }
}

