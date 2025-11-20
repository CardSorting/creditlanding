/**
 * Order Service - Manages print orders for decals
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError, ForbiddenError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import {
  PrintOrder,
  CreatePrintOrderInput,
  UpdateOrderStatusInput,
  OrderQuery,
  OrderWithDesignSet,
  OrderStatus,
} from '../types';

export class OrderService {
  /**
   * Initialize the print_orders table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping table initialization');
      return;
    }

    try {
      // Read and execute migration SQL
      const fs = await import('fs/promises');
      const path = await import('path');
      const migrationPath = path.join(__dirname, '../migrations/create_print_orders_table.sql');
      const migrationSQL = await fs.readFile(migrationPath, 'utf-8');
      
      await pool.query(migrationSQL);
      logger.info('Print orders table initialized');
    } catch (error: any) {
      // If file doesn't exist, create table manually
      if (error.code === 'ENOENT') {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS print_orders (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            design_set_id UUID NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
            shipping_name VARCHAR(255) NOT NULL,
            shipping_email VARCHAR(255) NOT NULL,
            shipping_address_line1 VARCHAR(255) NOT NULL,
            shipping_address_line2 VARCHAR(255),
            shipping_city VARCHAR(100) NOT NULL,
            shipping_state VARCHAR(100) NOT NULL,
            shipping_postal_code VARCHAR(20) NOT NULL,
            shipping_country VARCHAR(100) NOT NULL DEFAULT 'US',
            shipping_phone VARCHAR(20),
            quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
            variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
            notes TEXT,
            admin_notes TEXT,
            tracking_number VARCHAR(100),
            shipped_at TIMESTAMP WITH TIME ZONE,
            delivered_at TIMESTAMP WITH TIME ZONE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            cancelled_at TIMESTAMP WITH TIME ZONE
          );

          CREATE INDEX IF NOT EXISTS idx_print_orders_user_id ON print_orders(user_id);
          CREATE INDEX IF NOT EXISTS idx_print_orders_design_set_id ON print_orders(design_set_id);
          CREATE INDEX IF NOT EXISTS idx_print_orders_status ON print_orders(status);
          CREATE INDEX IF NOT EXISTS idx_print_orders_created_at ON print_orders(created_at DESC);
          CREATE INDEX IF NOT EXISTS idx_print_orders_user_status ON print_orders(user_id, status);
          CREATE INDEX IF NOT EXISTS idx_print_orders_status_created ON print_orders(status, created_at DESC);
        `);
        logger.info('Print orders table initialized (fallback)');
      } else {
        logger.error('Failed to initialize print_orders table', {
          error: error?.message,
          stack: error?.stack,
        });
      }
    }
  }

  /**
   * Create a new print order
   */
  static async createOrder(
    userId: string,
    input: CreatePrintOrderInput
  ): Promise<PrintOrder> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Validate input
    if (!input.designSetId) {
      throw new BadRequestError('Design set ID is required');
    }

    if (!input.shippingName || !input.shippingEmail || !input.shippingAddressLine1 ||
        !input.shippingCity || !input.shippingState || !input.shippingPostalCode) {
      throw new BadRequestError('All shipping fields are required');
    }

    if (!['alpha', 'beta', 'both'].includes(input.variantType)) {
      throw new BadRequestError('Variant type must be "alpha", "beta", or "both"');
    }

    const quantity = input.quantity || 1;
    if (quantity < 1 || quantity > 10) {
      throw new BadRequestError('Quantity must be between 1 and 10');
    }

    // Verify user owns the design set
    const designSetCheck = await pool.query<{ user_id: string }>(
      `SELECT DISTINCT user_id FROM user_designs WHERE design_set_id = $1 LIMIT 1`,
      [input.designSetId]
    );

    if (designSetCheck.rows.length === 0) {
      throw new NotFoundError('Design set not found');
    }

    if (designSetCheck.rows[0].user_id !== userId) {
      throw new ForbiddenError('You can only order decals from your own design sets');
    }

    try {
      const result = await pool.query<PrintOrder>(
        `
        INSERT INTO print_orders (
          user_id, design_set_id, status,
          shipping_name, shipping_email, shipping_address_line1, shipping_address_line2,
          shipping_city, shipping_state, shipping_postal_code, shipping_country, shipping_phone,
          quantity, variant_type, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *
        `,
        [
          userId,
          input.designSetId,
          'pending',
          input.shippingName,
          input.shippingEmail,
          input.shippingAddressLine1,
          input.shippingAddressLine2 || null,
          input.shippingCity,
          input.shippingState,
          input.shippingPostalCode,
          input.shippingCountry || 'US',
          input.shippingPhone || null,
          quantity,
          input.variantType,
          input.notes || null,
        ]
      );

      const order = result.rows[0];
      logger.info('Print order created', { orderId: order.id, userId, designSetId: input.designSetId });
      return order;
    } catch (error: any) {
      logger.error('Failed to create print order', {
        error: error?.message,
        stack: error?.stack,
        userId,
        designSetId: input.designSetId,
      });
      throw new InternalServerError('Failed to create print order');
    }
  }

  /**
   * Get orders with optional filters
   */
  static async getOrders(query: OrderQuery): Promise<{ orders: OrderWithDesignSet[]; total: number }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const limit = query.limit || 50;
    const offset = query.offset || 0;
    const sortBy = query.sortBy || 'created_at';
    const sortOrder = query.sortOrder || 'desc';

    try {
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (query.userId) {
        conditions.push(`user_id = $${paramIndex}`);
        params.push(query.userId);
        paramIndex++;
      }

      if (query.status) {
        conditions.push(`status = $${paramIndex}`);
        params.push(query.status);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM print_orders ${whereClause}`,
        params
      );
      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get orders with design set info
      const limitParam = paramIndex;
      const offsetParam = paramIndex + 1;
      const ordersResult = await pool.query<OrderWithDesignSet>(
        `
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        ${whereClause}
        ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
        LIMIT $${limitParam} OFFSET $${offsetParam}
        `,
        [...params, limit, offset]
      );

      return {
        orders: ordersResult.rows || [],
        total,
      };
    } catch (error: any) {
      logger.error('Failed to get orders', {
        error: error?.message,
        stack: error?.stack,
        query,
      });
      throw new InternalServerError('Failed to retrieve orders');
    }
  }

  /**
   * Get a single order by ID
   */
  static async getOrderById(orderId: string, userId?: string): Promise<OrderWithDesignSet> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderWithDesignSet>(
        `
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,
        [orderId]
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Order not found');
      }

      const order = result.rows[0];

      // If userId provided, verify ownership (unless admin)
      if (userId && order.user_id !== userId) {
        throw new ForbiddenError('You do not have permission to view this order');
      }

      return order;
    } catch (error: any) {
      if (error instanceof NotFoundError || error instanceof ForbiddenError) {
        throw error;
      }
      logger.error('Failed to get order', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve order');
    }
  }

  /**
   * Update order status (admin only)
   */
  static async updateOrderStatus(
    orderId: string,
    input: UpdateOrderStatusInput
  ): Promise<PrintOrder> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Get current order
      const currentOrder = await this.getOrderById(orderId);

      // Build update query dynamically
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      updates.push(`status = $${paramIndex}`);
      params.push(input.status);
      paramIndex++;

      if (input.adminNotes !== undefined) {
        updates.push(`admin_notes = $${paramIndex}`);
        params.push(input.adminNotes);
        paramIndex++;
      }

      if (input.trackingNumber !== undefined) {
        updates.push(`tracking_number = $${paramIndex}`);
        params.push(input.trackingNumber);
        paramIndex++;
      }

      // Set timestamps based on status
      if (input.status === 'shipped' && currentOrder.status !== 'shipped') {
        updates.push(`shipped_at = CURRENT_TIMESTAMP`);
      }

      if (input.status === 'delivered' && currentOrder.status !== 'delivered') {
        updates.push(`delivered_at = CURRENT_TIMESTAMP`);
      }

      if (input.status === 'cancelled' && currentOrder.status !== 'cancelled') {
        updates.push(`cancelled_at = CURRENT_TIMESTAMP`);
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      params.push(orderId);

      const result = await pool.query<PrintOrder>(
        `
        UPDATE print_orders
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
        `,
        params
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Order not found');
      }

      logger.info('Order status updated', {
        orderId,
        oldStatus: currentOrder.status,
        newStatus: input.status,
      });

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to update order status', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        input,
      });
      throw new InternalServerError('Failed to update order status');
    }
  }

  /**
   * Get order statistics
   */
  static async getOrderStats(): Promise<{
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{ status: OrderStatus; count: string }>(
        `
        SELECT status, COUNT(*) as count
        FROM print_orders
        GROUP BY status
        `
      );

      const stats = {
        total: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
      };

      result.rows.forEach((row) => {
        const count = parseInt(row.count, 10);
        stats.total += count;
        stats[row.status] = count;
      });

      return stats;
    } catch (error: any) {
      logger.error('Failed to get order stats', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to retrieve order statistics');
    }
  }
}

