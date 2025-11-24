/**
 * Order Search Service
 * Enhanced order search with full-text search capabilities (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderQuery, OrderWithDesignSet } from '../types';

export interface SearchFilters extends OrderQuery {
  searchTerm?: string;
  orderNumber?: string;
  email?: string;
  tags?: string[];
  dateFrom?: Date;
  dateTo?: Date;
  minQuantity?: number;
  maxQuantity?: number;
}

export class OrderSearchService {
  /**
   * Enhanced order search with multiple filters
   */
  static async searchOrders(filters: SearchFilters): Promise<{
    orders: OrderWithDesignSet[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      // User filter
      if (filters.userId) {
        conditions.push(`o.user_id = $${paramIndex}`);
        params.push(filters.userId);
        paramIndex++;
      }

      // Status filter
      if (filters.status) {
        conditions.push(`o.status = $${paramIndex}`);
        params.push(filters.status);
        paramIndex++;
      }

      // Search term (searches in order number, name, email, design set name)
      if (filters.searchTerm) {
        const searchPattern = `%${filters.searchTerm.toLowerCase()}%`;
        conditions.push(
          `(
            LOWER(o.order_number) LIKE $${paramIndex} OR
            LOWER(o.shipping_name) LIKE $${paramIndex} OR
            LOWER(o.shipping_email) LIKE $${paramIndex} OR
            LOWER(o.id::text) LIKE $${paramIndex} OR
            LOWER((SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1)) LIKE $${paramIndex}
          )`
        );
        params.push(searchPattern);
        paramIndex++;
      }

      // Order number filter
      if (filters.orderNumber) {
        conditions.push(`o.order_number = $${paramIndex}`);
        params.push(filters.orderNumber);
        paramIndex++;
      }

      // Email filter
      if (filters.email) {
        conditions.push(`LOWER(o.shipping_email) = LOWER($${paramIndex})`);
        params.push(filters.email);
        paramIndex++;
      }

      // Date range filters
      if (filters.dateFrom) {
        conditions.push(`o.created_at >= $${paramIndex}`);
        params.push(filters.dateFrom);
        paramIndex++;
      }

      if (filters.dateTo) {
        conditions.push(`o.created_at <= $${paramIndex}`);
        params.push(filters.dateTo);
        paramIndex++;
      }

      // Quantity filters
      if (filters.minQuantity !== undefined) {
        conditions.push(`o.quantity >= $${paramIndex}`);
        params.push(filters.minQuantity);
        paramIndex++;
      }

      if (filters.maxQuantity !== undefined) {
        conditions.push(`o.quantity <= $${paramIndex}`);
        params.push(filters.maxQuantity);
        paramIndex++;
      }

      // Tag filters
      if (filters.tags && filters.tags.length > 0) {
        conditions.push(
          `o.id IN (
            SELECT DISTINCT order_id FROM order_tags WHERE tag = ANY($${paramIndex}::text[])
          )`
        );
        params.push(filters.tags.map((t) => t.toLowerCase()));
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const limit = filters.limit || 50;
      const offset = filters.offset || 0;
      const sortBy = filters.sortBy || 'created_at';
      const sortOrder = filters.sortOrder || 'desc';

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
        SELECT COUNT(*) as count
        FROM print_orders o
        ${whereClause}
        `,
        params
      );
      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get orders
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
        ORDER BY o.${sortBy} ${sortOrder.toUpperCase()}
        LIMIT $${limitParam} OFFSET $${offsetParam}
        `,
        [...params, limit, offset]
      );

      return {
        orders: ordersResult.rows || [],
        total,
      };
    } catch (error: any) {
      logger.error('Failed to search orders', {
        error: error?.message,
        stack: error?.stack,
        filters,
      });
      throw new InternalServerError('Failed to search orders');
    }
  }
}

