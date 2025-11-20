/**
 * Order Communication History Service
 * Tracks all customer communications related to orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type CommunicationType = 'email' | 'sms' | 'phone' | 'chat' | 'note' | 'system';
export type CommunicationDirection = 'inbound' | 'outbound';

export interface OrderCommunication {
  id: string;
  order_id: string;
  communication_type: CommunicationType;
  direction: CommunicationDirection;
  subject?: string | null;
  content: string;
  from_email?: string | null;
  to_email?: string | null;
  from_phone?: string | null;
  to_phone?: string | null;
  sent_at?: Date | null;
  read_at?: Date | null;
  created_by?: string | null;
  created_at: Date;
}

export interface CreateCommunicationInput {
  orderId: string;
  communicationType: CommunicationType;
  direction: CommunicationDirection;
  subject?: string;
  content: string;
  fromEmail?: string;
  toEmail?: string;
  fromPhone?: string;
  toPhone?: string;
  createdBy?: string;
}

export class OrderCommunicationService {
  /**
   * Initialize order communications table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order communications table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_communications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          communication_type VARCHAR(20) NOT NULL 
            CHECK (communication_type IN ('email', 'sms', 'phone', 'chat', 'note', 'system')),
          direction VARCHAR(20) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
          subject VARCHAR(500),
          content TEXT NOT NULL,
          from_email VARCHAR(255),
          to_email VARCHAR(255),
          from_phone VARCHAR(20),
          to_phone VARCHAR(20),
          sent_at TIMESTAMP WITH TIME ZONE,
          read_at TIMESTAMP WITH TIME ZONE,
          created_by VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_communications_order_id ON order_communications(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_communications_type ON order_communications(communication_type);
        CREATE INDEX IF NOT EXISTS idx_order_communications_created_at ON order_communications(created_at DESC);
      `);
      logger.info('Order communications table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_communications table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create communication record
   */
  static async createCommunication(input: CreateCommunicationInput): Promise<OrderCommunication> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderCommunication>(
        `
        INSERT INTO order_communications (
          order_id, communication_type, direction, subject, content,
          from_email, to_email, from_phone, to_phone, sent_at, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
        `,
        [
          input.orderId,
          input.communicationType,
          input.direction,
          input.subject || null,
          input.content,
          input.fromEmail || null,
          input.toEmail || null,
          input.fromPhone || null,
          input.toPhone || null,
          input.communicationType === 'email' || input.communicationType === 'sms' ? new Date() : null,
          input.createdBy || null,
        ]
      );

      logger.debug('Communication created', {
        communicationId: result.rows[0].id,
        orderId: input.orderId,
        type: input.communicationType,
      });

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to create communication', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create communication');
    }
  }

  /**
   * Get communications for an order
   */
  static async getCommunications(orderId: string): Promise<OrderCommunication[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderCommunication>(
        `
        SELECT * FROM order_communications
        WHERE order_id = $1
        ORDER BY created_at DESC
        `,
        [orderId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get communications', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve communications');
    }
  }

  /**
   * Mark communication as read
   */
  static async markAsRead(communicationId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `UPDATE order_communications SET read_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [communicationId]
      );
    } catch (error: any) {
      logger.error('Failed to mark communication as read', {
        error: error?.message,
        stack: error?.stack,
        communicationId,
      });
      throw new InternalServerError('Failed to mark communication as read');
    }
  }

  /**
   * Get unread communications count for an order
   */
  static async getUnreadCount(orderId: string): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{ count: string }>(
        `
        SELECT COUNT(*) as count
        FROM order_communications
        WHERE order_id = $1 AND read_at IS NULL AND direction = 'inbound'
        `,
        [orderId]
      );

      return parseInt(result.rows[0]?.count || '0', 10);
    } catch (error: any) {
      logger.error('Failed to get unread count', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to get unread count');
    }
  }
}

