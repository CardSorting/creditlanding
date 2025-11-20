/**
 * Order Modification Service
 * Allows users to modify orders before processing (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError, ForbiddenError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderService } from './orderService';
import { OrderLineItemsService } from './orderLineItemsService';

export interface OrderModification {
  id: string;
  order_id: string;
  field_name: string;
  old_value: string;
  new_value: string;
  modified_by: string;
  created_at: Date;
}

export interface ModifyOrderInput {
  quantity?: number;
  variantType?: 'alpha' | 'beta' | 'both';
  shippingName?: string;
  shippingEmail?: string;
  shippingAddressLine1?: string;
  shippingAddressLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingPhone?: string;
  notes?: string;
}

export class OrderModificationService {
  /**
   * Initialize order modifications table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order modifications table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_modifications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          field_name VARCHAR(100) NOT NULL,
          old_value TEXT,
          new_value TEXT,
          modified_by VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_modifications_order_id ON order_modifications(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_modifications_created_at ON order_modifications(created_at DESC);
      `);
      logger.info('Order modifications table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_modifications table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Modify an order (only pending orders can be modified)
   */
  static async modifyOrder(
    orderId: string,
    userId: string,
    input: ModifyOrderInput
  ): Promise<any> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Get current order
    const currentOrder = await OrderService.getOrderById(orderId, userId);

    // Only allow modification of pending orders
    if (currentOrder.status !== 'pending') {
      throw new BadRequestError('Only pending orders can be modified');
    }

    // Verify ownership
    if (currentOrder.user_id !== userId) {
      throw new ForbiddenError('You can only modify your own orders');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const modifications: OrderModification[] = [];
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      // Track modifications
      const trackModification = (fieldName: string, oldValue: any, newValue: any) => {
        modifications.push({
          id: '',
          order_id: orderId,
          field_name: fieldName,
          old_value: String(oldValue || ''),
          new_value: String(newValue || ''),
          modified_by: userId,
          created_at: new Date(),
        });
      };

      if (input.quantity !== undefined && input.quantity !== currentOrder.quantity) {
        if (input.quantity < 1 || input.quantity > 10) {
          throw new BadRequestError('Quantity must be between 1 and 10');
        }
        trackModification('quantity', currentOrder.quantity, input.quantity);
        updates.push(`quantity = $${paramIndex}`);
        params.push(input.quantity);
        paramIndex++;
      }

      if (input.variantType !== undefined && input.variantType !== currentOrder.variant_type) {
        if (!['alpha', 'beta', 'both'].includes(input.variantType)) {
          throw new BadRequestError('Invalid variant type');
        }
        trackModification('variant_type', currentOrder.variant_type, input.variantType);
        updates.push(`variant_type = $${paramIndex}`);
        params.push(input.variantType);
        paramIndex++;
      }

      if (input.shippingName !== undefined && input.shippingName !== currentOrder.shipping_name) {
        trackModification('shipping_name', currentOrder.shipping_name, input.shippingName);
        updates.push(`shipping_name = $${paramIndex}`);
        params.push(input.shippingName);
        paramIndex++;
      }

      if (input.shippingEmail !== undefined && input.shippingEmail !== currentOrder.shipping_email) {
        trackModification('shipping_email', currentOrder.shipping_email, input.shippingEmail);
        updates.push(`shipping_email = $${paramIndex}`);
        params.push(input.shippingEmail);
        paramIndex++;
      }

      if (
        input.shippingAddressLine1 !== undefined &&
        input.shippingAddressLine1 !== currentOrder.shipping_address_line1
      ) {
        trackModification(
          'shipping_address_line1',
          currentOrder.shipping_address_line1,
          input.shippingAddressLine1
        );
        updates.push(`shipping_address_line1 = $${paramIndex}`);
        params.push(input.shippingAddressLine1);
        paramIndex++;
      }

      if (input.shippingAddressLine2 !== undefined) {
        trackModification(
          'shipping_address_line2',
          currentOrder.shipping_address_line2,
          input.shippingAddressLine2
        );
        updates.push(`shipping_address_line2 = $${paramIndex}`);
        params.push(input.shippingAddressLine2 || null);
        paramIndex++;
      }

      if (input.shippingCity !== undefined && input.shippingCity !== currentOrder.shipping_city) {
        trackModification('shipping_city', currentOrder.shipping_city, input.shippingCity);
        updates.push(`shipping_city = $${paramIndex}`);
        params.push(input.shippingCity);
        paramIndex++;
      }

      if (input.shippingState !== undefined && input.shippingState !== currentOrder.shipping_state) {
        trackModification('shipping_state', currentOrder.shipping_state, input.shippingState);
        updates.push(`shipping_state = $${paramIndex}`);
        params.push(input.shippingState);
        paramIndex++;
      }

      if (
        input.shippingPostalCode !== undefined &&
        input.shippingPostalCode !== currentOrder.shipping_postal_code
      ) {
        trackModification(
          'shipping_postal_code',
          currentOrder.shipping_postal_code,
          input.shippingPostalCode
        );
        updates.push(`shipping_postal_code = $${paramIndex}`);
        params.push(input.shippingPostalCode);
        paramIndex++;
      }

      if (
        input.shippingCountry !== undefined &&
        input.shippingCountry !== currentOrder.shipping_country
      ) {
        trackModification('shipping_country', currentOrder.shipping_country, input.shippingCountry);
        updates.push(`shipping_country = $${paramIndex}`);
        params.push(input.shippingCountry);
        paramIndex++;
      }

      if (input.shippingPhone !== undefined) {
        trackModification('shipping_phone', currentOrder.shipping_phone, input.shippingPhone);
        updates.push(`shipping_phone = $${paramIndex}`);
        params.push(input.shippingPhone || null);
        paramIndex++;
      }

      if (input.notes !== undefined) {
        trackModification('notes', currentOrder.notes, input.notes);
        updates.push(`notes = $${paramIndex}`);
        params.push(input.notes || null);
        paramIndex++;
      }

      if (updates.length === 0) {
        await client.query('COMMIT');
        return await OrderService.getOrderById(orderId, userId);
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(orderId);

      // Update order
      const orderResult = await client.query(
        `
        UPDATE print_orders
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
        `,
        params
      );

      // Save modifications history
      for (const mod of modifications) {
        await client.query(
          `
          INSERT INTO order_modifications (order_id, field_name, old_value, new_value, modified_by)
          VALUES ($1, $2, $3, $4, $5)
          `,
          [mod.order_id, mod.field_name, mod.old_value, mod.new_value, mod.modified_by]
        );
      }

      // Update line items if quantity or variant changed
      if (input.quantity !== undefined || input.variantType !== undefined) {
        try {
          await client.query(`DELETE FROM order_line_items WHERE order_id = $1`, [orderId]);
          await OrderLineItemsService.createLineItems(
            orderId,
            currentOrder.design_set_id,
            (input.variantType || currentOrder.variant_type) as 'alpha' | 'beta' | 'both',
            input.quantity || currentOrder.quantity
          );
        } catch (error) {
          logger.warn('Failed to update line items', {
            orderId,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      await client.query('COMMIT');
      return orderResult.rows[0];
    } catch (error: any) {
      await client.query('ROLLBACK');
      if (
        error instanceof NotFoundError ||
        error instanceof BadRequestError ||
        error instanceof ForbiddenError
      ) {
        throw error;
      }
      logger.error('Failed to modify order', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        userId,
      });
      throw new InternalServerError('Failed to modify order');
    } finally {
      client.release();
    }
  }

  /**
   * Get modification history for an order
   */
  static async getModificationHistory(orderId: string): Promise<OrderModification[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderModification>(
        `SELECT * FROM order_modifications WHERE order_id = $1 ORDER BY created_at DESC`,
        [orderId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get modification history', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve modification history');
    }
  }
}

