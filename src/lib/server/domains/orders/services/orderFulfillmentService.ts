/**
 * Order Fulfillment Service
 * Tracks order fulfillment status (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type FulfillmentStatus = 'unfulfilled' | 'partial' | 'fulfilled' | 'cancelled';

export interface OrderFulfillment {
  id: string;
  order_id: string;
  fulfillment_status: FulfillmentStatus;
  tracking_company?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipped_at?: Date | null;
  estimated_delivery_date?: Date | null;
  notes?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateFulfillmentInput {
  trackingCompany?: string;
  trackingNumber: string;
  trackingUrl?: string;
  notes?: string;
}

export interface UpdateFulfillmentInput {
  trackingCompany?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  notes?: string;
  estimatedDeliveryDate?: Date;
}

export class OrderFulfillmentService {
  /**
   * Initialize order fulfillments table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order fulfillments table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_fulfillments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          fulfillment_status VARCHAR(20) NOT NULL DEFAULT 'unfulfilled' 
            CHECK (fulfillment_status IN ('unfulfilled', 'partial', 'fulfilled', 'cancelled')),
          tracking_company VARCHAR(100),
          tracking_number VARCHAR(100),
          tracking_url TEXT,
          shipped_at TIMESTAMP WITH TIME ZONE,
          estimated_delivery_date DATE,
          notes TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_fulfillments_order_id ON order_fulfillments(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_fulfillments_status ON order_fulfillments(fulfillment_status);
        CREATE UNIQUE INDEX IF NOT EXISTS idx_order_fulfillments_order_unique ON order_fulfillments(order_id);
      `);
      logger.info('Order fulfillments table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_fulfillments table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create or update fulfillment for an order
   */
  static async createFulfillment(
    orderId: string,
    input: CreateFulfillmentInput
  ): Promise<OrderFulfillment> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Check if fulfillment already exists
      const existing = await client.query<OrderFulfillment>(
        `SELECT * FROM order_fulfillments WHERE order_id = $1`,
        [orderId]
      );

      if (existing.rows.length > 0) {
        // Update existing fulfillment
        const result = await client.query<OrderFulfillment>(
          `
          UPDATE order_fulfillments
          SET 
            fulfillment_status = 'fulfilled',
            tracking_company = COALESCE($1, tracking_company),
            tracking_number = COALESCE($2, tracking_number),
            tracking_url = COALESCE($3, tracking_url),
            shipped_at = COALESCE(CURRENT_TIMESTAMP, shipped_at),
            notes = COALESCE($4, notes),
            updated_at = CURRENT_TIMESTAMP
          WHERE order_id = $5
          RETURNING *
          `,
          [
            input.trackingCompany || null,
            input.trackingNumber,
            input.trackingUrl || null,
            input.notes || null,
            orderId,
          ]
        );

        await client.query('COMMIT');
        return result.rows[0];
      } else {
        // Create new fulfillment
        const result = await client.query<OrderFulfillment>(
          `
          INSERT INTO order_fulfillments (
            order_id, fulfillment_status, tracking_company, tracking_number, tracking_url, shipped_at, notes
          )
          VALUES ($1, 'fulfilled', $2, $3, $4, CURRENT_TIMESTAMP, $5)
          RETURNING *
          `,
          [
            orderId,
            input.trackingCompany || null,
            input.trackingNumber,
            input.trackingUrl || null,
            input.notes || null,
          ]
        );

        await client.query('COMMIT');
        return result.rows[0];
      }
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to create fulfillment', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        input,
      });
      throw new InternalServerError('Failed to create fulfillment');
    } finally {
      client.release();
    }
  }

  /**
   * Get fulfillment for an order
   */
  static async getFulfillment(orderId: string): Promise<OrderFulfillment | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderFulfillment>(
        `SELECT * FROM order_fulfillments WHERE order_id = $1`,
        [orderId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get fulfillment', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve fulfillment');
    }
  }

  /**
   * Update fulfillment
   */
  static async updateFulfillment(
    orderId: string,
    input: UpdateFulfillmentInput
  ): Promise<OrderFulfillment> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const fulfillment = await this.getFulfillment(orderId);
    if (!fulfillment) {
      throw new NotFoundError('Fulfillment not found');
    }

    try {
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (input.trackingCompany !== undefined) {
        updates.push(`tracking_company = $${paramIndex}`);
        params.push(input.trackingCompany || null);
        paramIndex++;
      }

      if (input.trackingNumber !== undefined) {
        updates.push(`tracking_number = $${paramIndex}`);
        params.push(input.trackingNumber || null);
        paramIndex++;
      }

      if (input.trackingUrl !== undefined) {
        updates.push(`tracking_url = $${paramIndex}`);
        params.push(input.trackingUrl || null);
        paramIndex++;
      }

      if (input.notes !== undefined) {
        updates.push(`notes = $${paramIndex}`);
        params.push(input.notes || null);
        paramIndex++;
      }

      if (input.estimatedDeliveryDate !== undefined) {
        updates.push(`estimated_delivery_date = $${paramIndex}`);
        params.push(input.estimatedDeliveryDate || null);
        paramIndex++;
      }

      if (updates.length === 0) {
        return fulfillment;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(orderId);

      const result = await pool.query<OrderFulfillment>(
        `
        UPDATE order_fulfillments
        SET ${updates.join(', ')}
        WHERE order_id = $${paramIndex}
        RETURNING *
        `,
        params
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to update fulfillment', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        input,
      });
      throw new InternalServerError('Failed to update fulfillment');
    }
  }
}

