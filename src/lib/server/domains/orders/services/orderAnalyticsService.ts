/**
 * Order Analytics Service
 * Provides analytics and reporting for orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderStatus } from '../types';

export interface OrderAnalytics {
  totalOrders: number;
  totalRevenue: number; // In credits
  averageOrderValue: number;
  ordersByStatus: Record<OrderStatus, number>;
  ordersByMonth: Array<{ month: string; count: number; revenue: number }>;
  ordersByDay: Array<{ day: string; count: number }>;
  topDesignSets: Array<{ designSetId: string; designSetName: string; orderCount: number }>;
  fulfillmentRate: number;
  averageFulfillmentTime: number; // In days
  cancellationRate: number;
}

export interface OrderAnalyticsFilters {
  startDate?: Date;
  endDate?: Date;
  status?: OrderStatus;
  userId?: string;
}

export class OrderAnalyticsService {
  /**
   * Get comprehensive order analytics
   */
  static async getAnalytics(filters?: OrderAnalyticsFilters): Promise<OrderAnalytics> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.startDate) {
        conditions.push(`created_at >= $${paramIndex}`);
        params.push(filters.startDate);
        paramIndex++;
      }

      if (filters?.endDate) {
        conditions.push(`created_at <= $${paramIndex}`);
        params.push(filters.endDate);
        paramIndex++;
      }

      if (filters?.status) {
        conditions.push(`status = $${paramIndex}`);
        params.push(filters.status);
        paramIndex++;
      }

      if (filters?.userId) {
        conditions.push(`user_id = $${paramIndex}`);
        params.push(filters.userId);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Total orders
      const totalResult = await pool.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM print_orders ${whereClause}`,
        params
      );
      const totalOrders = parseInt(totalResult.rows[0]?.count || '0', 10);

      // Orders by status
      const statusResult = await pool.query<{ status: OrderStatus; count: string }>(
        `
        SELECT status, COUNT(*) as count
        FROM print_orders
        ${whereClause}
        GROUP BY status
        `,
        params
      );

      const ordersByStatus: Record<OrderStatus, number> = {
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
      };

      statusResult.rows.forEach((row) => {
        ordersByStatus[row.status] = parseInt(row.count, 10);
      });

      // Orders by month (last 12 months)
      const monthResult = await pool.query<{ month: string; count: string }>(
        `
        SELECT 
          TO_CHAR(created_at, 'YYYY-MM') as month,
          COUNT(*) as count
        FROM print_orders
        ${whereClause}
        AND created_at >= NOW() - INTERVAL '12 months'
        GROUP BY TO_CHAR(created_at, 'YYYY-MM')
        ORDER BY month DESC
        `,
        params
      );

      const ordersByMonth = monthResult.rows.map((row) => ({
        month: row.month,
        count: parseInt(row.count, 10),
        revenue: 0, // Could calculate from credits if needed
      }));

      // Orders by day (last 30 days)
      const dayResult = await pool.query<{ day: string; count: string }>(
        `
        SELECT 
          DATE(created_at) as day,
          COUNT(*) as count
        FROM print_orders
        ${whereClause}
        AND created_at >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(created_at)
        ORDER BY day DESC
        `,
        params
      );

      const ordersByDay = dayResult.rows.map((row) => ({
        day: row.day,
        count: parseInt(row.count, 10),
      }));

      // Top design sets
      const topDesignSetsResult = await pool.query<{
        design_set_id: string;
        design_set_name: string;
        count: string;
      }>(
        `
        SELECT 
          o.design_set_id,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          COUNT(*) as count
        FROM print_orders o
        ${whereClause}
        GROUP BY o.design_set_id
        ORDER BY count DESC
        LIMIT 10
        `,
        params
      );

      const topDesignSets = topDesignSetsResult.rows.map((row) => ({
        designSetId: row.design_set_id,
        designSetName: row.design_set_name || 'Unknown',
        orderCount: parseInt(row.count, 10),
      }));

      // Fulfillment rate (delivered / total)
      const deliveredCount = ordersByStatus.delivered;
      const fulfillmentRate = totalOrders > 0 ? (deliveredCount / totalOrders) * 100 : 0;

      // Average fulfillment time (from created to delivered)
      const fulfillmentTimeResult = await pool.query<{ avg_days: string }>(
        `
        SELECT 
          AVG(EXTRACT(EPOCH FROM (delivered_at - created_at)) / 86400) as avg_days
        FROM print_orders
        ${whereClause}
        AND delivered_at IS NOT NULL
        `,
        params
      );

      const averageFulfillmentTime = fulfillmentTimeResult.rows[0]?.avg_days
        ? parseFloat(fulfillmentTimeResult.rows[0].avg_days)
        : 0;

      // Cancellation rate
      const cancelledCount = ordersByStatus.cancelled;
      const cancellationRate = totalOrders > 0 ? (cancelledCount / totalOrders) * 100 : 0;

      // Average order value (placeholder - would need credits calculation)
      const averageOrderValue = 0; // Could calculate from credits if needed

      return {
        totalOrders,
        totalRevenue: 0, // Could calculate from credits if needed
        averageOrderValue,
        ordersByStatus,
        ordersByMonth,
        ordersByDay,
        topDesignSets,
        fulfillmentRate: Math.round(fulfillmentRate * 100) / 100,
        averageFulfillmentTime: Math.round(averageFulfillmentTime * 100) / 100,
        cancellationRate: Math.round(cancellationRate * 100) / 100,
      };
    } catch (error: any) {
      logger.error('Failed to get order analytics', {
        error: error?.message,
        stack: error?.stack,
        filters,
      });
      throw new InternalServerError('Failed to retrieve order analytics');
    }
  }

  /**
   * Get order trends over time
   */
  static async getTrends(days: number = 30): Promise<Array<{ date: string; orders: number }>> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{ date: string; orders: string }>(
        `
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as orders
        FROM print_orders
        WHERE created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY DATE(created_at)
        ORDER BY date ASC
        `
      );

      return result.rows.map((row) => ({
        date: row.date,
        orders: parseInt(row.orders, 10),
      }));
    } catch (error: any) {
      logger.error('Failed to get order trends', {
        error: error?.message,
        stack: error?.stack,
        days,
      });
      throw new InternalServerError('Failed to retrieve order trends');
    }
  }
}

