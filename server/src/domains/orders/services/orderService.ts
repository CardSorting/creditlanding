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
import { emitDomainEvent, DomainEventType } from '../../../shared/events/event-emitter';
import { CheckoutSessionService } from './checkoutSessionService';
import { generateOrderNumber } from '../utils/orderNumberGenerator';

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
          
          -- Add idempotency key column if it doesn't exist
          DO $$ 
          BEGIN
            IF NOT EXISTS (
              SELECT 1 FROM information_schema.columns 
              WHERE table_name = 'print_orders' AND column_name = 'idempotency_key'
            ) THEN
              ALTER TABLE print_orders ADD COLUMN idempotency_key VARCHAR(255);
              CREATE UNIQUE INDEX IF NOT EXISTS idx_print_orders_idempotency_key ON print_orders(idempotency_key) WHERE idempotency_key IS NOT NULL;
            END IF;
            
            -- Add order_number column if it doesn't exist
            IF NOT EXISTS (
              SELECT 1 FROM information_schema.columns 
              WHERE table_name = 'print_orders' AND column_name = 'order_number'
            ) THEN
              ALTER TABLE print_orders ADD COLUMN order_number VARCHAR(20);
              CREATE UNIQUE INDEX IF NOT EXISTS idx_print_orders_order_number ON print_orders(order_number) WHERE order_number IS NOT NULL;
            END IF;
          END $$;
        `);
        logger.info('Print orders table initialized (fallback)');
      } else {
        logger.error('Failed to initialize print_orders table', {
          error: error?.message,
          stack: error?.stack,
        });
      }
    }
    
    // Initialize checkout sessions table
    await CheckoutSessionService.initializeTable();
    
    // Initialize saved addresses table
    const { SavedAddressService } = await import('./savedAddressService');
    await SavedAddressService.initializeTable();
    
    // Initialize order status history table
    const { OrderStatusHistoryService } = await import('./orderStatusHistoryService');
    await OrderStatusHistoryService.initializeTable();
    
    // Initialize order notes table
    const { OrderNotesService } = await import('./orderNotesService');
    await OrderNotesService.initializeTable();
    
    // Initialize order line items table
    const { OrderLineItemsService } = await import('./orderLineItemsService');
    await OrderLineItemsService.initializeTable();
    
    // Initialize order fulfillments table
    const { OrderFulfillmentService } = await import('./orderFulfillmentService');
    await OrderFulfillmentService.initializeTable();
    
    // Initialize order tags table
    const { OrderTagsService } = await import('./orderTagsService');
    await OrderTagsService.initializeTable();
    
    // Initialize order modifications table
    const { OrderModificationService } = await import('./orderModificationService');
    await OrderModificationService.initializeTable();
    
    // Initialize order webhooks table
    const { OrderWebhookService } = await import('./orderWebhookService');
    await OrderWebhookService.initializeTable();
    
    // Initialize webhook listeners
    OrderWebhookService.initializeWebhookListeners().catch((error) => {
      logger.warn('Failed to initialize webhook listeners', { error: error?.message });
    });
    
    // Initialize order discounts table
    const { OrderDiscountService } = await import('./orderDiscountService');
    await OrderDiscountService.initializeTable();
    
    // Initialize order returns table
    const { OrderReturnService } = await import('./orderReturnService');
    await OrderReturnService.initializeTable();
    
    // Initialize order archive functionality
    const { OrderArchiveService } = await import('./orderArchiveService');
    await OrderArchiveService.initializeTable();
    
    // Initialize order risk table
    const { OrderRiskService } = await import('./orderRiskService');
    await OrderRiskService.initializeTable();
    
    // Initialize order invoice functionality
    // (No table needed - uses existing order data)
    
    // Initialize order shipping labels table
    const { OrderShippingLabelService } = await import('./orderShippingLabelService');
    await OrderShippingLabelService.initializeTable();
    
    // Initialize order metadata table
    const { OrderMetadataService } = await import('./orderMetadataService');
    await OrderMetadataService.initializeTable();
    
    // Initialize order gift messages table
    const { OrderGiftMessageService } = await import('./orderGiftMessageService');
    await OrderGiftMessageService.initializeTable();
    
    // Initialize abandoned carts table
    const { AbandonedCartService } = await import('./abandonedCartService');
    await AbandonedCartService.initializeTable();
    
    // Initialize order communications table
    const { OrderCommunicationService } = await import('./orderCommunicationService');
    await OrderCommunicationService.initializeTable();
  }

  /**
   * Create a new print order with idempotency support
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

    // Check idempotency key if provided
    if (input.idempotencyKey) {
      const existingOrder = await pool.query<PrintOrder>(
        `SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2`,
        [input.idempotencyKey, userId]
      );
      
      if (existingOrder.rows.length > 0) {
        logger.info('Duplicate order prevented by idempotency key', {
          orderId: existingOrder.rows[0].id,
          idempotencyKey: input.idempotencyKey,
          userId,
        });
        return existingOrder.rows[0];
      }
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

      const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Generate human-readable order number
      const orderNumber = await generateOrderNumber();
      
      // If checkout session ID provided, delete the session after order creation
      if (input.checkoutSessionId) {
        try {
          await CheckoutSessionService.deleteSession(input.checkoutSessionId, userId);
        } catch (error) {
          // Log but don't fail if session deletion fails
          logger.warn('Failed to delete checkout session after order creation', {
            checkoutSessionId: input.checkoutSessionId,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      const result = await client.query<PrintOrder>(
        `
        INSERT INTO print_orders (
          user_id, design_set_id, status, order_number,
          shipping_name, shipping_email, shipping_address_line1, shipping_address_line2,
          shipping_city, shipping_state, shipping_postal_code, shipping_country, shipping_phone,
          quantity, variant_type, notes, idempotency_key
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
        `,
        [
          userId,
          input.designSetId,
          'pending',
          orderNumber,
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
          input.idempotencyKey || null,
        ]
      );

      await client.query('COMMIT');
      const order = result.rows[0];
      
      // Analyze order risk
      try {
        const { OrderRiskService } = await import('./orderRiskService');
        await OrderRiskService.analyzeOrder(order);
      } catch (error) {
        logger.warn('Failed to analyze order risk', {
          orderId: order.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Send order confirmation notification
      try {
        const { OrderNotificationService } = await import('./orderNotificationService');
        await OrderNotificationService.sendOrderConfirmation(order);
      } catch (error) {
        logger.warn('Failed to send order confirmation notification', {
          orderId: order.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Create order line items
      try {
        const { OrderLineItemsService } = await import('./orderLineItemsService');
        await OrderLineItemsService.createLineItems(
          order.id,
          input.designSetId,
          input.variantType,
          quantity
        );
      } catch (error) {
        logger.warn('Failed to create order line items', {
          orderId: order.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Create initial fulfillment record
      try {
        await pool.query(
          `INSERT INTO order_fulfillments (order_id, fulfillment_status) VALUES ($1, 'unfulfilled')`,
          [order.id]
        );
      } catch (error) {
        logger.warn('Failed to create initial fulfillment', {
          orderId: order.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Create initial status history entry
      try {
        const { OrderStatusHistoryService } = await import('./orderStatusHistoryService');
        await OrderStatusHistoryService.createHistory({
          orderId: order.id,
          status: 'pending',
          performedBy: userId,
        });
      } catch (error) {
        // Log but don't fail if history creation fails
        logger.warn('Failed to create initial order status history', {
          orderId: order.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Emit domain event
      emitDomainEvent(DomainEventType.ORDER_CREATED, {
        orderId: order.id,
        orderNumber: order.order_number,
        userId,
        designSetId: input.designSetId,
        status: order.status,
        quantity,
        variantType: input.variantType,
      }, userId);

      logger.info('Print order created', { orderId: order.id, userId, designSetId: input.designSetId });
      return order;
    } catch (error: any) {
      await client.query('ROLLBACK');
      
      // Handle unique constraint violation (idempotency key)
      if (error?.code === '23505' && input.idempotencyKey) {
        const existingOrder = await pool.query<PrintOrder>(
          `SELECT * FROM print_orders WHERE idempotency_key = $1 AND user_id = $2`,
          [input.idempotencyKey, userId]
        );
        
        if (existingOrder.rows.length > 0) {
          logger.info('Duplicate order prevented by idempotency key (constraint)', {
            orderId: existingOrder.rows[0].id,
            idempotencyKey: input.idempotencyKey,
            userId,
          });
          return existingOrder.rows[0];
        }
      }
      
      logger.error('Failed to create print order', {
        error: error?.message,
        stack: error?.stack,
        userId,
        designSetId: input.designSetId,
      });
      throw new InternalServerError('Failed to create print order');
    } finally {
      client.release();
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

      // Exclude archived orders by default (unless explicitly requested)
      if (!query.includeArchived) {
        conditions.push(`(is_archived IS NULL OR is_archived = false)`);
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
   * Cancel order (user can cancel their own pending orders)
   */
  static async cancelOrder(orderId: string, userId: string): Promise<PrintOrder> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const currentOrder = await this.getOrderById(orderId, userId);

      // Only allow cancellation of pending orders
      if (currentOrder.status !== 'pending') {
        throw new BadRequestError('Only pending orders can be cancelled');
      }

      // Verify ownership
      if (currentOrder.user_id !== userId) {
        throw new ForbiddenError('You can only cancel your own orders');
      }

      const result = await pool.query<PrintOrder>(
        `
        UPDATE print_orders
        SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,
        [orderId]
      );

      const cancelledOrder = result.rows[0];

      // Create status history entry
      try {
        const { OrderStatusHistoryService } = await import('./orderStatusHistoryService');
        await OrderStatusHistoryService.createHistory({
          orderId,
          status: 'cancelled',
          previousStatus: currentOrder.status,
          notes: 'Cancelled by user',
          performedBy: userId,
        });
      } catch (error) {
        logger.warn('Failed to create order status history for cancellation', {
          orderId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      // Emit domain events
      emitDomainEvent(DomainEventType.ORDER_CANCELLED, {
        orderId,
        orderNumber: cancelledOrder.order_number,
        reason: 'User cancelled',
      }, userId);
      
      // Send cancellation notification
      try {
        const { OrderNotificationService } = await import('./orderNotificationService');
        await OrderNotificationService.sendCancellationNotification(cancelledOrder);
      } catch (error) {
        logger.warn('Failed to send cancellation notification', {
          orderId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      emitDomainEvent(DomainEventType.ORDER_STATUS_CHANGED, {
        orderId,
        oldStatus: currentOrder.status,
        newStatus: 'cancelled',
      }, userId);

      logger.info('Order cancelled by user', {
        orderId,
        orderNumber: cancelledOrder.order_number,
        userId,
      });

      return cancelledOrder;
    } catch (error: any) {
      if (
        error instanceof NotFoundError ||
        error instanceof BadRequestError ||
        error instanceof ForbiddenError
      ) {
        throw error;
      }
      logger.error('Failed to cancel order', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        userId,
      });
      throw new InternalServerError('Failed to cancel order');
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
        
        // Update fulfillment status
        if (input.trackingNumber) {
          try {
            const { OrderFulfillmentService } = await import('./orderFulfillmentService');
            await OrderFulfillmentService.createFulfillment(orderId, {
              trackingNumber: input.trackingNumber,
              notes: input.adminNotes,
            });
          } catch (error) {
            logger.warn('Failed to update fulfillment on shipment', {
              orderId,
              error: error instanceof Error ? error.message : 'Unknown error',
            });
          }
        }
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

      const updatedOrder = result.rows[0];
      
      // Create status history entry
      try {
        const { OrderStatusHistoryService } = await import('./orderStatusHistoryService');
        await OrderStatusHistoryService.createHistory({
          orderId,
          status: input.status,
          previousStatus: currentOrder.status,
          notes: input.adminNotes,
          trackingNumber: input.trackingNumber,
          performedBy: 'admin', // Admin updates
        });
      } catch (error) {
        logger.warn('Failed to create order status history', {
          orderId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
      
      // Emit domain events based on status change
      emitDomainEvent(DomainEventType.ORDER_STATUS_CHANGED, {
        orderId,
        oldStatus: currentOrder.status,
        newStatus: input.status,
      }, currentOrder.user_id);
      
      // Send notification
      try {
        const { OrderNotificationService } = await import('./orderNotificationService');
        if (input.status === 'shipped' && input.trackingNumber) {
          await OrderNotificationService.sendShippingNotification(updatedOrder, input.trackingNumber);
        } else if (input.status === 'delivered') {
          await OrderNotificationService.sendDeliveryNotification(updatedOrder);
        } else {
          await OrderNotificationService.sendStatusUpdate(updatedOrder, input.status);
        }
      } catch (error) {
        logger.warn('Failed to send status update notification', {
          orderId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      if (input.status === 'shipped' && currentOrder.status !== 'shipped') {
        emitDomainEvent(DomainEventType.ORDER_SHIPPED, {
          orderId,
          trackingNumber: input.trackingNumber,
        }, currentOrder.user_id);
      }

      if (input.status === 'delivered' && currentOrder.status !== 'delivered') {
        emitDomainEvent(DomainEventType.ORDER_DELIVERED, {
          orderId,
        }, currentOrder.user_id);
      }

      if (input.status === 'cancelled' && currentOrder.status !== 'cancelled') {
        emitDomainEvent(DomainEventType.ORDER_CANCELLED, {
          orderId,
          reason: input.adminNotes,
        }, currentOrder.user_id);
      }

      emitDomainEvent(DomainEventType.ORDER_UPDATED, {
        orderId,
        status: input.status,
      }, currentOrder.user_id);

      logger.info('Order status updated', {
        orderId,
        oldStatus: currentOrder.status,
        newStatus: input.status,
      });

      return updatedOrder;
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

