/**
 * Order Metadata Service
 * Manages custom fields and metadata for orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface OrderMetadata {
  id: string;
  order_id: string;
  key: string;
  value: string;
  created_at: Date;
  updated_at: Date;
}

export interface SetMetadataInput {
  key: string;
  value: string;
}

export class OrderMetadataService {
  /**
   * Initialize order metadata table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order metadata table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_metadata (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          key VARCHAR(255) NOT NULL,
          value TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(order_id, key)
        );

        CREATE INDEX IF NOT EXISTS idx_order_metadata_order_id ON order_metadata(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_metadata_key ON order_metadata(key);
      `);
      logger.info('Order metadata table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_metadata table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Set metadata for an order
   */
  static async setMetadata(
    orderId: string,
    input: SetMetadataInput
  ): Promise<OrderMetadata> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderMetadata>(
        `
        INSERT INTO order_metadata (order_id, key, value)
        VALUES ($1, $2, $3)
        ON CONFLICT (order_id, key) DO UPDATE SET
          value = EXCLUDED.value,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *
        `,
        [orderId, input.key, input.value]
      );

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to set metadata', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        input,
      });
      throw new InternalServerError('Failed to set metadata');
    }
  }

  /**
   * Get metadata for an order
   */
  static async getMetadata(orderId: string): Promise<Record<string, string>> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderMetadata>(
        `SELECT key, value FROM order_metadata WHERE order_id = $1`,
        [orderId]
      );

      const metadata: Record<string, string> = {};
      result.rows.forEach((row) => {
        metadata[row.key] = row.value;
      });

      return metadata;
    } catch (error: any) {
      logger.error('Failed to get metadata', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to retrieve metadata');
    }
  }

  /**
   * Get specific metadata key
   */
  static async getMetadataKey(orderId: string, key: string): Promise<string | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<OrderMetadata>(
        `SELECT value FROM order_metadata WHERE order_id = $1 AND key = $2`,
        [orderId, key]
      );

      return result.rows[0]?.value || null;
    } catch (error: any) {
      logger.error('Failed to get metadata key', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        key,
      });
      throw new InternalServerError('Failed to retrieve metadata key');
    }
  }

  /**
   * Delete metadata key
   */
  static async deleteMetadata(orderId: string, key: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `DELETE FROM order_metadata WHERE order_id = $1 AND key = $2`,
        [orderId, key]
      );
    } catch (error: any) {
      logger.error('Failed to delete metadata', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        key,
      });
      throw new InternalServerError('Failed to delete metadata');
    }
  }

  /**
   * Set multiple metadata entries
   */
  static async setMultipleMetadata(
    orderId: string,
    metadata: Record<string, string>
  ): Promise<OrderMetadata[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const results: OrderMetadata[] = [];

      for (const [key, value] of Object.entries(metadata)) {
        const result = await client.query<OrderMetadata>(
          `
          INSERT INTO order_metadata (order_id, key, value)
          VALUES ($1, $2, $3)
          ON CONFLICT (order_id, key) DO UPDATE SET
            value = EXCLUDED.value,
            updated_at = CURRENT_TIMESTAMP
          RETURNING *
          `,
          [orderId, key, value]
        );
        results.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return results;
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to set multiple metadata', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        metadata,
      });
      throw new InternalServerError('Failed to set multiple metadata');
    } finally {
      client.release();
    }
  }
}

