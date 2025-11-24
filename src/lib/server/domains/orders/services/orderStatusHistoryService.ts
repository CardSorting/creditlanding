/**
 * Order Status History Service
 * Tracks order status changes with timestamps (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderStatus } from '../types';

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  previous_status?: OrderStatus | null;
  notes?: string | null;
  tracking_number?: string | null;
  performed_by?: string | null; // user_id or 'system'
  created_at: Date;
}

export interface CreateStatusHistoryInput {
  orderId: string;
  status: OrderStatus;
  previousStatus?: OrderStatus;
  notes?: string;
  trackingNumber?: string;
  performedBy?: string;
}

export class OrderStatusHistoryService {
  /**
   * Initialize order status history table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order status history table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_status_history (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
          previous_status VARCHAR(20) CHECK (previous_status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
          notes TEXT,
          tracking_number VARCHAR(100),
          performed_by VARCHAR(255), -- user_id or 'system'
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON order_status_history(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_status ON order_status_history(status);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_created_at ON order_status_history(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_order_status_history_order_created ON order_status_history(order_id, created_at DESC);
      `);
      logger.info('Order status history table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_status_history table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a status history entry
   */
  static async createHistory(input: CreateStatusHistoryInput): Promise<OrderStatusHistory> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderStatusHistory>(
        `
        INSERT INTO order_status_history (
          order_id, status, previous_status, notes, tracking_number, performed_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `,
        [
          input.orderId,
          input.status,
          input.previousStatus || null,
          input.notes || null,
          input.trackingNumber || null,
          input.performedBy || 'system',
        ]
      );

      logger.debug('Order status history created', {
        orderId: input.orderId,
        status: input.status,
        previousStatus: input.previousStatus,
      });

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to create order status history', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create order status history');
    }
  }

  /**
   * Get status history for an order
   */
  static async getHistory(orderId: string): Promise<OrderStatusHistory[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderStatusHistory>(
        `
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at ASC
        `,
        [orderId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get order status history', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve order status history');
    }
  }

  /**
   * Get latest status for an order
   */
  static async getLatestStatus(orderId: string): Promise<OrderStatusHistory | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderStatusHistory>(
        `
        SELECT * FROM order_status_history
        WHERE order_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [orderId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get latest order status', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve latest order status');
    }
  }
}

