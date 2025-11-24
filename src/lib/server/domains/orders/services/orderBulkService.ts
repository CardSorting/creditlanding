/**
 * Order Bulk Operations Service
 * Handles bulk operations on orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderStatus } from '../types';
import { OrderTagsService } from './orderTagsService';
import { OrderStatusHistoryService } from './orderStatusHistoryService';

export interface BulkOperation {
  operation: 'update_status' | 'add_tags' | 'remove_tags' | 'delete';
  orderIds: string[];
  params?: {
    status?: OrderStatus;
    tags?: string[];
    performedBy?: string;
  };
}

export interface BulkOperationResult {
  success: number;
  failed: number;
  errors: Array<{ orderId: string; error: string }>;
}

export class OrderBulkService {
  /**
   * Execute bulk operation on orders
   */
  static async executeBulkOperation(
    operation: BulkOperation,
    userId: string
  ): Promise<BulkOperationResult> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!operation.orderIds || operation.orderIds.length === 0) {
      throw new BadRequestError('No order IDs provided');
    }

    if (operation.orderIds.length > 1000) {
      throw new BadRequestError('Maximum 1000 orders per bulk operation');
    }

    const result: BulkOperationResult = {
      success: 0,
      failed: 0,
      errors: [],
    };

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      switch (operation.operation) {
        case 'update_status':
          await this.bulkUpdateStatus(client, operation, userId, result);
          break;
        case 'add_tags':
          await this.bulkAddTags(operation, userId, result);
          break;
        case 'remove_tags':
          await this.bulkRemoveTags(operation, userId, result);
          break;
        case 'delete':
          await this.bulkDelete(client, operation, userId, result);
          break;
        default:
          throw new BadRequestError(`Unknown bulk operation: ${operation.operation}`);
      }

      await client.query('COMMIT');
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Bulk operation failed', {
        error: error?.message,
        stack: error?.stack,
        operation,
      });
      throw new InternalServerError('Bulk operation failed');
    } finally {
      client.release();
    }

    return result;
  }

  /**
   * Bulk update order status
   */
  private static async bulkUpdateStatus(
    client: any,
    operation: BulkOperation,
    userId: string,
    result: BulkOperationResult
  ): Promise<void> {
    if (!operation.params?.status) {
      throw new BadRequestError('Status is required for update_status operation');
    }

    const newStatus = operation.params.status;

    for (const orderId of operation.orderIds) {
      try {
        // Get current order
        const orderResult = await client.query(
          `SELECT status FROM print_orders WHERE id = $1`,
          [orderId]
        );

        if (orderResult.rows.length === 0) {
          result.failed++;
          result.errors.push({ orderId, error: 'Order not found' });
          continue;
        }

        const oldStatus = orderResult.rows[0].status;

        // Update status
        await client.query(
          `
          UPDATE print_orders
          SET status = $1, updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
          `,
          [newStatus, orderId]
        );

        // Update timestamps based on status
        if (newStatus === 'shipped' && oldStatus !== 'shipped') {
          await client.query(
            `UPDATE print_orders SET shipped_at = CURRENT_TIMESTAMP WHERE id = $1`,
            [orderId]
          );
        }

        if (newStatus === 'delivered' && oldStatus !== 'delivered') {
          await client.query(
            `UPDATE print_orders SET delivered_at = CURRENT_TIMESTAMP WHERE id = $1`,
            [orderId]
          );
        }

        if (newStatus === 'cancelled' && oldStatus !== 'cancelled') {
          await client.query(
            `UPDATE print_orders SET cancelled_at = CURRENT_TIMESTAMP WHERE id = $1`,
            [orderId]
          );
        }

        // Create status history
        try {
          await OrderStatusHistoryService.createHistory({
            orderId,
            status: newStatus,
            previousStatus: oldStatus,
            performedBy: operation.params.performedBy || userId,
          });
        } catch (error) {
          logger.warn('Failed to create status history', { orderId, error });
        }

        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({ orderId, error: error.message || 'Unknown error' });
      }
    }
  }

  /**
   * Bulk add tags
   */
  private static async bulkAddTags(
    operation: BulkOperation,
    userId: string,
    result: BulkOperationResult
  ): Promise<void> {
    if (!operation.params?.tags || operation.params.tags.length === 0) {
      throw new BadRequestError('Tags are required for add_tags operation');
    }

    for (const orderId of operation.orderIds) {
      try {
        await OrderTagsService.addTags(orderId, operation.params.tags!);
        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({ orderId, error: error.message || 'Unknown error' });
      }
    }
  }

  /**
   * Bulk remove tags
   */
  private static async bulkRemoveTags(
    operation: BulkOperation,
    userId: string,
    result: BulkOperationResult
  ): Promise<void> {
    if (!operation.params?.tags || operation.params.tags.length === 0) {
      throw new BadRequestError('Tags are required for remove_tags operation');
    }

    for (const orderId of operation.orderIds) {
      try {
        await OrderTagsService.removeTags(orderId, operation.params.tags!);
        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({ orderId, error: error.message || 'Unknown error' });
      }
    }
  }

  /**
   * Bulk delete orders (only pending or cancelled)
   */
  private static async bulkDelete(
    client: any,
    operation: BulkOperation,
    userId: string,
    result: BulkOperationResult
  ): Promise<void> {
    for (const orderId of operation.orderIds) {
      try {
        // Verify order can be deleted (only pending or cancelled)
        const orderResult = await client.query(
          `SELECT status FROM print_orders WHERE id = $1`,
          [orderId]
        );

        if (orderResult.rows.length === 0) {
          result.failed++;
          result.errors.push({ orderId, error: 'Order not found' });
          continue;
        }

        const status = orderResult.rows[0].status;
        if (status !== 'pending' && status !== 'cancelled') {
          result.failed++;
          result.errors.push({
            orderId,
            error: 'Only pending or cancelled orders can be deleted',
          });
          continue;
        }

        await client.query(`DELETE FROM print_orders WHERE id = $1`, [orderId]);
        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({ orderId, error: error.message || 'Unknown error' });
      }
    }
  }
}

