/**
 * Order Risk Analysis Service
 * Analyzes orders for potential fraud or risk (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { PrintOrder } from '../types';

export type RiskLevel = 'low' | 'medium' | 'high';
export type RiskIndicator = 
  | 'new_customer'
  | 'high_value_order'
  | 'rapid_orders'
  | 'unusual_address'
  | 'email_mismatch'
  | 'suspicious_pattern';

export interface OrderRisk {
  order_id: string;
  risk_level: RiskLevel;
  risk_score: number; // 0-100
  indicators: RiskIndicator[];
  notes?: string | null;
  reviewed: boolean;
  reviewed_by?: string | null;
  reviewed_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class OrderRiskService {
  /**
   * Initialize order risk table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order risk table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_risk (
          order_id UUID PRIMARY KEY REFERENCES print_orders(id) ON DELETE CASCADE,
          risk_level VARCHAR(20) NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
          risk_score INTEGER NOT NULL DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
          indicators TEXT[],
          notes TEXT,
          reviewed BOOLEAN NOT NULL DEFAULT false,
          reviewed_by VARCHAR(255),
          reviewed_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_risk_level ON order_risk(risk_level);
        CREATE INDEX IF NOT EXISTS idx_order_risk_reviewed ON order_risk(reviewed);
        CREATE INDEX IF NOT EXISTS idx_order_risk_score ON order_risk(risk_score DESC);
      `);
      logger.info('Order risk table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_risk table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Analyze order for risk
   */
  static async analyzeOrder(order: PrintOrder): Promise<OrderRisk> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const indicators: RiskIndicator[] = [];
      let riskScore = 0;

      // Check if new customer (first order)
      const orderCountResult = await pool.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM print_orders WHERE user_id = $1 AND id != $2`,
        [order.user_id, order.id]
      );
      const previousOrderCount = parseInt(orderCountResult.rows[0]?.count || '0', 10);

      if (previousOrderCount === 0) {
        indicators.push('new_customer');
        riskScore += 10;
      }

      // Check for rapid orders (multiple orders in short time)
      const recentOrdersResult = await pool.query<{ count: string }>(
        `
        SELECT COUNT(*) as count 
        FROM print_orders 
        WHERE user_id = $1 
        AND created_at > NOW() - INTERVAL '1 hour'
        AND id != $2
        `,
        [order.user_id, order.id]
      );
      const recentOrderCount = parseInt(recentOrdersResult.rows[0]?.count || '0', 10);

      if (recentOrderCount >= 3) {
        indicators.push('rapid_orders');
        riskScore += 20;
      }

      // Check for high quantity
      if (order.quantity >= 8) {
        indicators.push('high_value_order');
        riskScore += 15;
      }

      // Determine risk level
      let riskLevel: RiskLevel = 'low';
      if (riskScore >= 50) {
        riskLevel = 'high';
      } else if (riskScore >= 25) {
        riskLevel = 'medium';
      }

      // Check if risk already exists
      const existingRisk = await pool.query<OrderRisk>(
        `SELECT * FROM order_risk WHERE order_id = $1`,
        [order.id]
      );

      if (existingRisk.rows.length > 0) {
        // Update existing risk
        const result = await pool.query<OrderRisk>(
          `
          UPDATE order_risk
          SET 
            risk_level = $1,
            risk_score = $2,
            indicators = $3,
            updated_at = CURRENT_TIMESTAMP
          WHERE order_id = $4
          RETURNING *
          `,
          [riskLevel, riskScore, indicators, order.id]
        );
        return result.rows[0];
      } else {
        // Create new risk record
        const result = await pool.query<OrderRisk>(
          `
          INSERT INTO order_risk (
            order_id, risk_level, risk_score, indicators
          )
          VALUES ($1, $2, $3, $4)
          RETURNING *
          `,
          [order.id, riskLevel, riskScore, indicators]
        );
        return result.rows[0];
      }
    } catch (error: any) {
      logger.error('Failed to analyze order risk', {
        error: error?.message,
        stack: error?.stack,
        orderId: order.id,
      });
      throw new InternalServerError('Failed to analyze order risk');
    }
  }

  /**
   * Get risk for an order
   */
  static async getRisk(orderId: string): Promise<OrderRisk | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderRisk>(
        `SELECT * FROM order_risk WHERE order_id = $1`,
        [orderId]
      );
      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get order risk', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve order risk');
    }
  }

  /**
   * Mark risk as reviewed
   */
  static async markReviewed(orderId: string, reviewedBy: string, notes?: string): Promise<OrderRisk> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderRisk>(
        `
        UPDATE order_risk
        SET 
          reviewed = true,
          reviewed_by = $1,
          reviewed_at = CURRENT_TIMESTAMP,
          notes = COALESCE($2, notes),
          updated_at = CURRENT_TIMESTAMP
        WHERE order_id = $3
        RETURNING *
        `,
        [reviewedBy, notes || null, orderId]
      );

      if (result.rows.length === 0) {
        throw new InternalServerError('Risk record not found');
      }

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to mark risk as reviewed', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        reviewedBy,
      });
      throw new InternalServerError('Failed to mark risk as reviewed');
    }
  }

  /**
   * Get high-risk orders
   */
  static async getHighRiskOrders(limit: number = 50): Promise<OrderRisk[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderRisk>(
        `
        SELECT * FROM order_risk
        WHERE risk_level = 'high' AND reviewed = false
        ORDER BY risk_score DESC, created_at DESC
        LIMIT $1
        `,
        [limit]
      );
      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get high-risk orders', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to retrieve high-risk orders');
    }
  }
}

