/**
 * Order Shipping Label Service
 * Generates shipping labels for orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError, BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { PrintOrder } from '../types';

export interface ShippingLabel {
  orderId: string;
  trackingNumber: string;
  carrier: string;
  service: string;
  labelUrl?: string;
  labelData?: string; // Base64 encoded label
  cost: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    weight: number;
  };
  created_at: Date;
}

export interface CreateShippingLabelInput {
  orderId: string;
  carrier: string;
  service: string;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    weight: number;
  };
}

export class OrderShippingLabelService {
  /**
   * Initialize shipping labels table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping shipping labels table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_shipping_labels (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          tracking_number VARCHAR(100) NOT NULL,
          carrier VARCHAR(50) NOT NULL,
          service VARCHAR(50) NOT NULL,
          label_url TEXT,
          label_data TEXT,
          cost DECIMAL(10, 2) DEFAULT 0,
          dimensions JSONB,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_shipping_labels_order_id ON order_shipping_labels(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_shipping_labels_tracking ON order_shipping_labels(tracking_number);
      `);
      logger.info('Order shipping labels table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_shipping_labels table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Generate shipping label for an order
   */
  static async generateLabel(input: CreateShippingLabelInput): Promise<ShippingLabel> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Verify order exists and is ready to ship
    const orderResult = await pool.query<PrintOrder>(
      `SELECT * FROM print_orders WHERE id = $1`,
      [input.orderId]
    );

    if (orderResult.rows.length === 0) {
      throw new NotFoundError('Order not found');
    }

    const order = orderResult.rows[0];

    if (order.status !== 'processing' && order.status !== 'pending') {
      throw new BadRequestError('Order must be in processing or pending status to generate shipping label');
    }

    try {
      // Generate tracking number (mock - in production would integrate with carrier API)
      const trackingNumber = this.generateTrackingNumber(input.carrier);

      // Calculate shipping cost (mock calculation)
      const cost = this.calculateShippingCost(input.carrier, input.service, input.dimensions);

      // Generate label URL (mock - in production would get from carrier API)
      const labelUrl = `https://labels.example.com/${trackingNumber}`;

      // Store shipping label
      const result = await pool.query<ShippingLabel>(
        `
        INSERT INTO order_shipping_labels (
          order_id, tracking_number, carrier, service, label_url, cost, dimensions
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `,
        [
          input.orderId,
          trackingNumber,
          input.carrier,
          input.service,
          labelUrl,
          cost,
          input.dimensions ? JSON.stringify(input.dimensions) : null,
        ]
      );

      // Update order with tracking number
      await pool.query(
        `
        UPDATE print_orders
        SET tracking_number = $1, status = 'shipped', shipped_at = CURRENT_TIMESTAMP
        WHERE id = $2
        `,
        [trackingNumber, input.orderId]
      );

      logger.info('Shipping label generated', {
        orderId: input.orderId,
        trackingNumber,
        carrier: input.carrier,
      });

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        throw error;
      }
      logger.error('Failed to generate shipping label', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to generate shipping label');
    }
  }

  /**
   * Get shipping label for an order
   */
  static async getLabel(orderId: string): Promise<ShippingLabel | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<ShippingLabel>(
        `
        SELECT * FROM order_shipping_labels
        WHERE order_id = $1
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [orderId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get shipping label', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve shipping label');
    }
  }

  /**
   * Generate tracking number (mock)
   */
  private static generateTrackingNumber(carrier: string): string {
    const prefix = carrier.toUpperCase().substring(0, 3);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `${prefix}${timestamp}${random}`;
  }

  /**
   * Calculate shipping cost (mock)
   */
  private static calculateShippingCost(
    carrier: string,
    service: string,
    dimensions?: { length: number; width: number; height: number; weight: number }
  ): number {
    // Mock calculation - in production would use carrier API
    const baseCost = 5.0;
    const weightMultiplier = dimensions?.weight ? dimensions.weight * 0.5 : 1;
    const serviceMultiplier = service === 'express' ? 2 : service === 'priority' ? 1.5 : 1;
    return Math.round((baseCost * weightMultiplier * serviceMultiplier) * 100) / 100;
  }
}

