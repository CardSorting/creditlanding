/**
 * Order Return Service
 * Manages order returns and refunds (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError, ForbiddenError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderService } from './orderService';

export type ReturnStatus = 'requested' | 'approved' | 'rejected' | 'received' | 'refunded' | 'cancelled';
export type ReturnReason = 'defective' | 'wrong_item' | 'not_as_described' | 'changed_mind' | 'other';

export interface OrderReturn {
  id: string;
  order_id: string;
  user_id: string;
  return_status: ReturnStatus;
  return_reason: ReturnReason;
  reason_description?: string | null;
  refund_amount?: number | null;
  refund_method?: string | null; // 'original_payment', 'store_credit', etc.
  tracking_number?: string | null;
  admin_notes?: string | null;
  requested_at: Date;
  approved_at?: Date | null;
  received_at?: Date | null;
  refunded_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateReturnInput {
  orderId: string;
  userId: string;
  returnReason: ReturnReason;
  reasonDescription?: string;
}

export interface UpdateReturnInput {
  returnStatus?: ReturnStatus;
  refundAmount?: number;
  refundMethod?: string;
  trackingNumber?: string;
  adminNotes?: string;
}

export class OrderReturnService {
  /**
   * Initialize order returns table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order returns table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_returns (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          return_status VARCHAR(20) NOT NULL DEFAULT 'requested' 
            CHECK (return_status IN ('requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled')),
          return_reason VARCHAR(50) NOT NULL 
            CHECK (return_reason IN ('defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other')),
          reason_description TEXT,
          refund_amount DECIMAL(10, 2),
          refund_method VARCHAR(50),
          tracking_number VARCHAR(100),
          admin_notes TEXT,
          requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          approved_at TIMESTAMP WITH TIME ZONE,
          received_at TIMESTAMP WITH TIME ZONE,
          refunded_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_returns_order_id ON order_returns(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_returns_user_id ON order_returns(user_id);
        CREATE INDEX IF NOT EXISTS idx_order_returns_status ON order_returns(return_status);
        CREATE UNIQUE INDEX IF NOT EXISTS idx_order_returns_order_unique ON order_returns(order_id);
      `);
      logger.info('Order returns table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_returns table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a return request
   */
  static async createReturn(input: CreateReturnInput): Promise<OrderReturn> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Verify order exists and belongs to user
    const order = await OrderService.getOrderById(input.orderId, input.userId);

    // Only allow returns for delivered orders
    if (order.status !== 'delivered') {
      throw new BadRequestError('Returns can only be requested for delivered orders');
    }

    // Check if return already exists
    const existingReturn = await pool.query<OrderReturn>(
      `SELECT * FROM order_returns WHERE order_id = $1`,
      [input.orderId]
    );

    if (existingReturn.rows.length > 0) {
      const existing = existingReturn.rows[0];
      if (existing.return_status !== 'cancelled' && existing.return_status !== 'rejected') {
        throw new BadRequestError('Return request already exists for this order');
      }
    }

    try {
      const result = await pool.query<OrderReturn>(
        `
        INSERT INTO order_returns (
          order_id, user_id, return_reason, reason_description
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [input.orderId, input.userId, input.returnReason, input.reasonDescription || null]
      );

      logger.info('Return request created', {
        returnId: result.rows[0].id,
        orderId: input.orderId,
        userId: input.userId,
      });

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to create return request', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create return request');
    }
  }

  /**
   * Get return by order ID
   */
  static async getReturnByOrderId(orderId: string, userId?: string): Promise<OrderReturn | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const query = userId
        ? `SELECT * FROM order_returns WHERE order_id = $1 AND user_id = $2`
        : `SELECT * FROM order_returns WHERE order_id = $1`;
      const params = userId ? [orderId, userId] : [orderId];

      const result = await pool.query<OrderReturn>(query, params);
      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get return', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        userId,
      });
      throw new InternalServerError('Failed to retrieve return');
    }
  }

  /**
   * Update return (admin only)
   */
  static async updateReturn(
    returnId: string,
    input: UpdateReturnInput
  ): Promise<OrderReturn> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (input.returnStatus !== undefined) {
        updates.push(`return_status = $${paramIndex}`);
        params.push(input.returnStatus);
        paramIndex++;

        // Set timestamps based on status
        if (input.returnStatus === 'approved') {
          updates.push(`approved_at = CURRENT_TIMESTAMP`);
        }
        if (input.returnStatus === 'received') {
          updates.push(`received_at = CURRENT_TIMESTAMP`);
        }
        if (input.returnStatus === 'refunded') {
          updates.push(`refunded_at = CURRENT_TIMESTAMP`);
        }
      }

      if (input.refundAmount !== undefined) {
        updates.push(`refund_amount = $${paramIndex}`);
        params.push(input.refundAmount);
        paramIndex++;
      }

      if (input.refundMethod !== undefined) {
        updates.push(`refund_method = $${paramIndex}`);
        params.push(input.refundMethod || null);
        paramIndex++;
      }

      if (input.trackingNumber !== undefined) {
        updates.push(`tracking_number = $${paramIndex}`);
        params.push(input.trackingNumber || null);
        paramIndex++;
      }

      if (input.adminNotes !== undefined) {
        updates.push(`admin_notes = $${paramIndex}`);
        params.push(input.adminNotes || null);
        paramIndex++;
      }

      if (updates.length === 0) {
        const result = await pool.query<OrderReturn>(
          `SELECT * FROM order_returns WHERE id = $1`,
          [returnId]
        );
        if (result.rows.length === 0) {
          throw new NotFoundError('Return not found');
        }
        return result.rows[0];
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(returnId);

      const result = await pool.query<OrderReturn>(
        `
        UPDATE order_returns
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
        `,
        params
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Return not found');
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to update return', {
        error: error?.message,
        stack: error?.stack,
        returnId,
        input,
      });
      throw new InternalServerError('Failed to update return');
    }
  }

  /**
   * Cancel return request (user)
   */
  static async cancelReturn(returnId: string, userId: string): Promise<OrderReturn> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderReturn>(
        `SELECT * FROM order_returns WHERE id = $1`,
        [returnId]
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Return not found');
      }

      const returnRequest = result.rows[0];

      if (returnRequest.user_id !== userId) {
        throw new ForbiddenError('You can only cancel your own return requests');
      }

      if (returnRequest.return_status !== 'requested') {
        throw new BadRequestError('Only requested returns can be cancelled');
      }

      const updateResult = await pool.query<OrderReturn>(
        `
        UPDATE order_returns
        SET return_status = 'cancelled', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,
        [returnId]
      );

      return updateResult.rows[0];
    } catch (error: any) {
      if (
        error instanceof NotFoundError ||
        error instanceof ForbiddenError ||
        error instanceof BadRequestError
      ) {
        throw error;
      }
      logger.error('Failed to cancel return', {
        error: error?.message,
        stack: error?.stack,
        returnId,
        userId,
      });
      throw new InternalServerError('Failed to cancel return');
    }
  }
}

