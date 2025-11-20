/**
 * Order Tags Service
 * Manages order tags/labels for organization (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface OrderTag {
  id: string;
  order_id: string;
  tag: string;
  created_at: Date;
}

export class OrderTagsService {
  /**
   * Initialize order tags table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order tags table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_tags (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          tag VARCHAR(50) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id, tag)
        );

        CREATE INDEX IF NOT EXISTS idx_order_tags_order_id ON order_tags(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_tags_tag ON order_tags(tag);
      `);
      logger.info('Order tags table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_tags table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Add tags to an order
   */
  static async addTags(orderId: string, tags: string[]): Promise<OrderTag[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (tags.length === 0) {
      return [];
    }

    try {
      // Normalize tags (lowercase, trim)
      const normalizedTags = tags.map((tag) => tag.trim().toLowerCase()).filter((tag) => tag.length > 0);

      if (normalizedTags.length === 0) {
        return [];
      }

      const results: OrderTag[] = [];

      for (const tag of normalizedTags) {
        try {
          const result = await pool.query<OrderTag>(
            `
            INSERT INTO order_tags (order_id, tag)
            VALUES ($1, $2)
            ON CONFLICT (order_id, tag) DO NOTHING
            RETURNING *
            `,
            [orderId, tag]
          );

          if (result.rows.length > 0) {
            results.push(result.rows[0]);
          }
        } catch (error: any) {
          // Ignore duplicate tag errors
          if (error?.code !== '23505') {
            logger.warn('Failed to add tag', { orderId, tag, error: error?.message });
          }
        }
      }

      return results;
    } catch (error: any) {
      logger.error('Failed to add tags', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        tags,
      });
      throw new InternalServerError('Failed to add tags');
    }
  }

  /**
   * Remove tags from an order
   */
  static async removeTags(orderId: string, tags: string[]): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (tags.length === 0) {
      return;
    }

    try {
      const normalizedTags = tags.map((tag) => tag.trim().toLowerCase());

      await pool.query(
        `DELETE FROM order_tags WHERE order_id = $1 AND tag = ANY($2::text[])`,
        [orderId, normalizedTags]
      );

      logger.debug('Tags removed', { orderId, tags: normalizedTags });
    } catch (error: any) {
      logger.error('Failed to remove tags', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        tags,
      });
      throw new InternalServerError('Failed to remove tags');
    }
  }

  /**
   * Get tags for an order
   */
  static async getTags(orderId: string): Promise<string[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderTag>(
        `SELECT tag FROM order_tags WHERE order_id = $1 ORDER BY created_at ASC`,
        [orderId]
      );

      return result.rows.map((row) => row.tag);
    } catch (error: any) {
      logger.error('Failed to get tags', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve tags');
    }
  }

  /**
   * Get all unique tags
   */
  static async getAllTags(): Promise<string[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{ tag: string }>(
        `SELECT DISTINCT tag FROM order_tags ORDER BY tag ASC`
      );

      return result.rows.map((row) => row.tag);
    } catch (error: any) {
      logger.error('Failed to get all tags', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to retrieve tags');
    }
  }

  /**
   * Get orders by tag
   */
  static async getOrdersByTag(tag: string): Promise<string[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const normalizedTag = tag.trim().toLowerCase();
      const result = await pool.query<{ order_id: string }>(
        `SELECT DISTINCT order_id FROM order_tags WHERE tag = $1`,
        [normalizedTag]
      );

      return result.rows.map((row) => row.order_id);
    } catch (error: any) {
      logger.error('Failed to get orders by tag', {
        error: error?.message,
        stack: error?.stack,
        tag,
      });
      throw new InternalServerError('Failed to retrieve orders by tag');
    }
  }
}

