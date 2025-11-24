/**
 * Order Export Service
 * Exports orders to various formats (CSV, JSON) (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderQuery, OrderWithDesignSet } from '../types';

export type ExportFormat = 'csv' | 'json';

export interface ExportOptions {
  format: ExportFormat;
  filters?: OrderQuery;
  includeLineItems?: boolean;
  includeNotes?: boolean;
  includeHistory?: boolean;
}

export class OrderExportService {
  /**
   * Export orders to specified format
   */
  static async exportOrders(options: ExportOptions): Promise<string> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Build query
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (options.filters?.userId) {
        conditions.push(`user_id = $${paramIndex}`);
        params.push(options.filters.userId);
        paramIndex++;
      }

      if (options.filters?.status) {
        conditions.push(`status = $${paramIndex}`);
        params.push(options.filters.status);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const limit = options.filters?.limit || 10000; // Max 10k for export

      // Get orders
      const ordersResult = await pool.query<OrderWithDesignSet>(
        `
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        ${whereClause}
        ORDER BY o.created_at DESC
        LIMIT $${paramIndex}
        `,
        [...params, limit]
      );

      const orders = ordersResult.rows;

      if (options.format === 'csv') {
        return this.exportToCSV(orders, options);
      } else {
        return this.exportToJSON(orders, options);
      }
    } catch (error: any) {
      logger.error('Failed to export orders', {
        error: error?.message,
        stack: error?.stack,
        options,
      });
      throw new InternalServerError('Failed to export orders');
    }
  }

  /**
   * Export orders to CSV format
   */
  private static exportToCSV(orders: OrderWithDesignSet[], options: ExportOptions): string {
    const headers = [
      'Order Number',
      'Order ID',
      'User ID',
      'Design Set ID',
      'Design Set Name',
      'Status',
      'Quantity',
      'Variant Type',
      'Shipping Name',
      'Shipping Email',
      'Shipping Address',
      'Shipping City',
      'Shipping State',
      'Shipping Postal Code',
      'Shipping Country',
      'Shipping Phone',
      'Tracking Number',
      'Created At',
      'Updated At',
      'Shipped At',
      'Delivered At',
    ];

    const rows = orders.map((order) => [
      order.order_number || order.id.slice(0, 8),
      order.id,
      order.user_id,
      order.design_set_id,
      order.design_set_name || '',
      order.status,
      order.quantity.toString(),
      order.variant_type,
      order.shipping_name,
      order.shipping_email,
      order.shipping_address_line1,
      order.shipping_city,
      order.shipping_state,
      order.shipping_postal_code,
      order.shipping_country,
      order.shipping_phone || '',
      order.tracking_number || '',
      order.created_at.toISOString(),
      order.updated_at.toISOString(),
      order.shipped_at?.toISOString() || '',
      order.delivered_at?.toISOString() || '',
    ]);

    // Escape CSV values
    const escapeCSV = (value: any): string => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ];

    return csvRows.join('\n');
  }

  /**
   * Export orders to JSON format
   */
  private static exportToJSON(orders: OrderWithDesignSet[], options: ExportOptions): string {
    const exportData = orders.map((order) => ({
      orderNumber: order.order_number,
      orderId: order.id,
      userId: order.user_id,
      designSetId: order.design_set_id,
      designSetName: order.design_set_name,
      status: order.status,
      quantity: order.quantity,
      variantType: order.variant_type,
      shipping: {
        name: order.shipping_name,
        email: order.shipping_email,
        addressLine1: order.shipping_address_line1,
        addressLine2: order.shipping_address_line2,
        city: order.shipping_city,
        state: order.shipping_state,
        postalCode: order.shipping_postal_code,
        country: order.shipping_country,
        phone: order.shipping_phone,
      },
      trackingNumber: order.tracking_number,
      notes: order.notes,
      adminNotes: order.admin_notes,
      timestamps: {
        createdAt: order.created_at.toISOString(),
        updatedAt: order.updated_at.toISOString(),
        shippedAt: order.shipped_at?.toISOString(),
        deliveredAt: order.delivered_at?.toISOString(),
        cancelledAt: order.cancelled_at?.toISOString(),
      },
    }));

    return JSON.stringify(exportData, null, 2);
  }
}

