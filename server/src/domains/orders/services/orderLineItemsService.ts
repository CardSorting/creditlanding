/**
 * Order Line Items Service
 * Manages order line items for better order representation (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface OrderLineItem {
  id: string;
  order_id: string;
  design_set_id: string;
  design_set_name?: string;
  variant_type: 'alpha' | 'beta' | 'both';
  quantity: number;
  unit_price?: number; // In credits (if applicable)
  total_price?: number; // In credits (if applicable)
  created_at: Date;
}

export interface CreateLineItemInput {
  orderId: string;
  designSetId: string;
  variantType: 'alpha' | 'beta' | 'both';
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

export class OrderLineItemsService {
  /**
   * Initialize order line items table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order line items table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_line_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          design_set_name VARCHAR(255),
          variant_type VARCHAR(10) NOT NULL CHECK (variant_type IN ('alpha', 'beta', 'both')),
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          unit_price DECIMAL(10, 2),
          total_price DECIMAL(10, 2),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_line_items_order_id ON order_line_items(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_line_items_design_set_id ON order_line_items(design_set_id);
      `);
      logger.info('Order line items table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_line_items table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create line items for an order
   */
  static async createLineItems(
    orderId: string,
    designSetId: string,
    variantType: 'alpha' | 'beta' | 'both',
    quantity: number
  ): Promise<OrderLineItem[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Get design set name
      const designSetResult = await pool.query<{ name: string }>(
        `SELECT name FROM user_designs WHERE design_set_id = $1 LIMIT 1`,
        [designSetId]
      );
      const designSetName = designSetResult.rows[0]?.name || null;

      // Create line item
      const result = await pool.query<OrderLineItem>(
        `
        INSERT INTO order_line_items (
          order_id, design_set_id, design_set_name, variant_type, quantity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [orderId, designSetId, designSetName, variantType, quantity]
      );

      logger.debug('Order line item created', {
        lineItemId: result.rows[0].id,
        orderId,
        designSetId,
      });

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to create order line items', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        designSetId,
      });
      throw new InternalServerError('Failed to create order line items');
    }
  }

  /**
   * Get line items for an order
   */
  static async getLineItems(orderId: string): Promise<OrderLineItem[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderLineItem>(
        `SELECT * FROM order_line_items WHERE order_id = $1 ORDER BY created_at ASC`,
        [orderId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get order line items', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve order line items');
    }
  }
}

