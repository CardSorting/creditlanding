/**
 * Order Archive Service
 * Archives old orders for better performance (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export class OrderArchiveService {
  /**
   * Initialize archived orders table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping archived orders table initialization');
      return;
    }

    try {
      // Add archive flag to existing table if it doesn't exist
      await pool.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'print_orders' AND column_name = 'is_archived'
          ) THEN
            ALTER TABLE print_orders ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT false;
            CREATE INDEX IF NOT EXISTS idx_print_orders_is_archived ON print_orders(is_archived);
          END IF;
        END $$;
      `);
      logger.info('Order archive functionality initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order archive functionality', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Archive orders older than specified days (default: 365 days)
   */
  static async archiveOldOrders(daysOld: number = 365): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Only archive delivered or cancelled orders
      const result = await pool.query(
        `
        UPDATE print_orders
        SET is_archived = true, updated_at = CURRENT_TIMESTAMP
        WHERE is_archived = false
        AND (status = 'delivered' OR status = 'cancelled')
        AND created_at < NOW() - INTERVAL '${daysOld} days'
        RETURNING id
        `
      );

      const archivedCount = result.rows.length;
      logger.info('Orders archived', { count: archivedCount, daysOld });
      return archivedCount;
    } catch (error: any) {
      logger.error('Failed to archive old orders', {
        error: error?.message,
        stack: error?.stack,
        daysOld,
      });
      throw new InternalServerError('Failed to archive old orders');
    }
  }

  /**
   * Unarchive orders
   */
  static async unarchiveOrders(orderIds: string[]): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query(
        `
        UPDATE print_orders
        SET is_archived = false, updated_at = CURRENT_TIMESTAMP
        WHERE id = ANY($1::uuid[])
        RETURNING id
        `,
        [orderIds]
      );

      const unarchivedCount = result.rows.length;
      logger.info('Orders unarchived', { count: unarchivedCount });
      return unarchivedCount;
    } catch (error: any) {
      logger.error('Failed to unarchive orders', {
        error: error?.message,
        stack: error?.stack,
        orderIds,
      });
      throw new InternalServerError('Failed to unarchive orders');
    }
  }

  /**
   * Get archived orders count
   */
  static async getArchivedCount(): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM print_orders WHERE is_archived = true`
      );
      return parseInt(result.rows[0]?.count || '0', 10);
    } catch (error: any) {
      logger.error('Failed to get archived count', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to get archived count');
    }
  }
}

