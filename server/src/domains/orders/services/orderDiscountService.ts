/**
 * Order Discount Service
 * Manages discounts and coupon codes (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type DiscountType = 'percentage' | 'fixed_amount' | 'free_shipping';
export type DiscountStatus = 'active' | 'inactive' | 'expired';

export interface Discount {
  id: string;
  code: string;
  name?: string | null;
  description?: string | null;
  discount_type: DiscountType;
  discount_value: number; // Percentage (0-100) or fixed amount
  minimum_order_amount?: number | null;
  maximum_discount_amount?: number | null;
  usage_limit?: number | null;
  usage_count: number;
  status: DiscountStatus;
  starts_at?: Date | null;
  ends_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDiscountInput {
  code: string;
  name?: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  startsAt?: Date;
  endsAt?: Date;
}

export interface ApplyDiscountResult {
  discount: Discount;
  discountAmount: number;
  finalAmount: number;
}

export class OrderDiscountService {
  /**
   * Initialize discounts table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping discounts table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_discounts (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          code VARCHAR(50) NOT NULL UNIQUE,
          name VARCHAR(255),
          description TEXT,
          discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping')),
          discount_value DECIMAL(10, 2) NOT NULL,
          minimum_order_amount DECIMAL(10, 2),
          maximum_discount_amount DECIMAL(10, 2),
          usage_limit INTEGER,
          usage_count INTEGER NOT NULL DEFAULT 0,
          status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
          starts_at TIMESTAMP WITH TIME ZONE,
          ends_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_discounts_code ON order_discounts(code);
        CREATE INDEX IF NOT EXISTS idx_order_discounts_status ON order_discounts(status);
        CREATE INDEX IF NOT EXISTS idx_order_discounts_active ON order_discounts(status, starts_at, ends_at);
      `);
      logger.info('Order discounts table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_discounts table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a discount
   */
  static async createDiscount(input: CreateDiscountInput): Promise<Discount> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Validate discount value
    if (input.discountType === 'percentage' && (input.discountValue < 0 || input.discountValue > 100)) {
      throw new BadRequestError('Percentage discount must be between 0 and 100');
    }

    if (input.discountType === 'fixed_amount' && input.discountValue < 0) {
      throw new BadRequestError('Fixed amount discount must be positive');
    }

    try {
      const result = await pool.query<Discount>(
        `
        INSERT INTO order_discounts (
          code, name, description, discount_type, discount_value,
          minimum_order_amount, maximum_discount_amount, usage_limit,
          starts_at, ends_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
        `,
        [
          input.code.toUpperCase(),
          input.name || null,
          input.description || null,
          input.discountType,
          input.discountValue,
          input.minimumOrderAmount || null,
          input.maximumDiscountAmount || null,
          input.usageLimit || null,
          input.startsAt || null,
          input.endsAt || null,
        ]
      );

      logger.info('Discount created', { discountId: result.rows[0].id, code: input.code });
      return result.rows[0];
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new BadRequestError('Discount code already exists');
      }
      logger.error('Failed to create discount', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create discount');
    }
  }

  /**
   * Validate and apply discount code
   */
  static async validateDiscount(
    code: string,
    orderAmount: number
  ): Promise<ApplyDiscountResult> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<Discount>(
        `SELECT * FROM order_discounts WHERE code = $1`,
        [code.toUpperCase()]
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Discount code not found');
      }

      const discount = result.rows[0];

      // Check status
      if (discount.status !== 'active') {
        throw new BadRequestError('Discount code is not active');
      }

      // Check dates
      const now = new Date();
      if (discount.starts_at && new Date(discount.starts_at) > now) {
        throw new BadRequestError('Discount code has not started yet');
      }

      if (discount.ends_at && new Date(discount.ends_at) < now) {
        throw new BadRequestError('Discount code has expired');
      }

      // Check usage limit
      if (discount.usage_limit && discount.usage_count >= discount.usage_limit) {
        throw new BadRequestError('Discount code has reached its usage limit');
      }

      // Check minimum order amount
      if (discount.minimum_order_amount && orderAmount < discount.minimum_order_amount) {
        throw new BadRequestError(
          `Minimum order amount of ${discount.minimum_order_amount} required`
        );
      }

      // Calculate discount amount
      let discountAmount = 0;

      if (discount.discount_type === 'percentage') {
        discountAmount = (orderAmount * discount.discount_value) / 100;
        if (discount.maximum_discount_amount) {
          discountAmount = Math.min(discountAmount, discount.maximum_discount_amount);
        }
      } else if (discount.discount_type === 'fixed_amount') {
        discountAmount = Math.min(discount.discount_value, orderAmount);
      } else if (discount.discount_type === 'free_shipping') {
        discountAmount = 0; // Shipping cost would be calculated separately
      }

      const finalAmount = Math.max(0, orderAmount - discountAmount);

      return {
        discount,
        discountAmount: Math.round(discountAmount * 100) / 100,
        finalAmount: Math.round(finalAmount * 100) / 100,
      };
    } catch (error: any) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        throw error;
      }
      logger.error('Failed to validate discount', {
        error: error?.message,
        stack: error?.stack,
        code,
      });
      throw new InternalServerError('Failed to validate discount');
    }
  }

  /**
   * Record discount usage
   */
  static async recordUsage(discountId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `
        UPDATE order_discounts
        SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        `,
        [discountId]
      );
    } catch (error: any) {
      logger.error('Failed to record discount usage', {
        error: error?.message,
        stack: error?.stack,
        discountId,
      });
      throw new InternalServerError('Failed to record discount usage');
    }
  }

  /**
   * Get all active discounts
   */
  static async getActiveDiscounts(): Promise<Discount[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const now = new Date();
      const result = await pool.query<Discount>(
        `
        SELECT * FROM order_discounts
        WHERE status = 'active'
        AND (starts_at IS NULL OR starts_at <= $1)
        AND (ends_at IS NULL OR ends_at >= $1)
        AND (usage_limit IS NULL OR usage_count < usage_limit)
        ORDER BY created_at DESC
        `,
        [now]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get active discounts', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to retrieve active discounts');
    }
  }
}

