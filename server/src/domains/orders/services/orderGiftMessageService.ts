/**
 * Order Gift Message Service
 * Manages gift messages for orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface GiftMessage {
  id: string;
  order_id: string;
  from_name: string;
  to_name: string;
  message: string;
  created_at: Date;
}

export interface CreateGiftMessageInput {
  fromName: string;
  toName: string;
  message: string;
}

export class OrderGiftMessageService {
  /**
   * Initialize gift messages table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping gift messages table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_gift_messages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          from_name VARCHAR(255) NOT NULL,
          to_name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id)
        );

        CREATE INDEX IF NOT EXISTS idx_order_gift_messages_order_id ON order_gift_messages(order_id);
      `);
      logger.info('Order gift messages table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_gift_messages table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create or update gift message for an order
   */
  static async setGiftMessage(
    orderId: string,
    input: CreateGiftMessageInput
  ): Promise<GiftMessage> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (input.message.length > 500) {
      throw new Error('Gift message cannot exceed 500 characters');
    }

    try {
      const result = await pool.query<GiftMessage>(
        `
        INSERT INTO order_gift_messages (order_id, from_name, to_name, message)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (order_id) DO UPDATE SET
          from_name = EXCLUDED.from_name,
          to_name = EXCLUDED.to_name,
          message = EXCLUDED.message
        RETURNING *
        `,
        [orderId, input.fromName, input.toName, input.message]
      );

      logger.debug('Gift message set', { orderId, fromName: input.fromName });
      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to set gift message', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        input,
      });
      throw new InternalServerError('Failed to set gift message');
    }
  }

  /**
   * Get gift message for an order
   */
  static async getGiftMessage(orderId: string): Promise<GiftMessage | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<GiftMessage>(
        `SELECT * FROM order_gift_messages WHERE order_id = $1`,
        [orderId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get gift message', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve gift message');
    }
  }

  /**
   * Delete gift message
   */
  static async deleteGiftMessage(orderId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(`DELETE FROM order_gift_messages WHERE order_id = $1`, [orderId]);
      logger.debug('Gift message deleted', { orderId });
    } catch (error: any) {
      logger.error('Failed to delete gift message', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to delete gift message');
    }
  }
}

