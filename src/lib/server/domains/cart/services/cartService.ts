/**
 * Cart Service
 * Manages cart items storage in the database
 */

import { PoolClient } from 'pg';
import { BadRequestError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { getDatabasePool, withTransaction } from '../../drops/utils/database';

export interface CartItem {
  id: string;
  userId: string;
  type: string;
  itemId: string;
  quantity: number;
  metadata: Record<string, unknown>;
  addedAt: Date;
  updatedAt: Date;
}

/**
 * Service for managing cart items in the database
 */
export class CartService {
  /**
   * Ensure cart_items table exists
   */
  private static async ensureTable(client: PoolClient): Promise<void> {
    await client.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id VARCHAR(255) PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        item_id VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
        metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
        added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, item_id, type)
      );
      
      CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id, added_at DESC);
      CREATE INDEX IF NOT EXISTS idx_cart_items_user_type ON cart_items(user_id, type);
    `);
  }

  /**
   * Add item to cart
   */
  static async addItem(
    userId: string,
    item: {
      id: string;
      type: string;
      itemId: string;
      quantity?: number;
      metadata?: Record<string, unknown>;
    }
  ): Promise<CartItem> {
    return withTransaction(async (client) => {
      await this.ensureTable(client);

      const cartItem = {
        id: item.id,
        userId,
        type: item.type,
        itemId: item.itemId,
        quantity: item.quantity || 1,
        metadata: item.metadata || {},
        addedAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await client.query<{
        id: string;
        user_id: string;
        type: string;
        item_id: string;
        quantity: number;
        metadata: unknown;
        added_at: Date;
        updated_at: Date;
      }>(
        `INSERT INTO cart_items (
          id, user_id, type, item_id, quantity, metadata, added_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (user_id, item_id, type) 
        DO UPDATE SET 
          quantity = EXCLUDED.quantity,
          metadata = EXCLUDED.metadata,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *`,
        [
          cartItem.id,
          cartItem.userId,
          cartItem.type,
          cartItem.itemId,
          cartItem.quantity,
          JSON.stringify(cartItem.metadata),
          cartItem.addedAt,
          cartItem.updatedAt,
        ]
      );

      logger.info('Cart item added', {
        userId,
        itemId: item.id,
        type: item.type,
      });

      return this.mapCartItem(result.rows[0]);
    });
  }

  /**
   * Update cart item
   */
  static async updateItem(
    userId: string,
    itemId: string,
    updates: {
      quantity?: number;
      metadata?: Record<string, unknown>;
    }
  ): Promise<CartItem> {
    return withTransaction(async (client) => {
      await this.ensureTable(client);

      const updateFields: string[] = [];
      const params: (string | number | string)[] = [itemId, userId];
      let paramIndex = 3;

      if (updates.quantity !== undefined) {
        updateFields.push(`quantity = $${paramIndex}`);
        params.push(updates.quantity);
        paramIndex++;
      }

      if (updates.metadata !== undefined) {
        updateFields.push(`metadata = $${paramIndex}`);
        params.push(JSON.stringify(updates.metadata));
        paramIndex++;
      }

      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

      if (updateFields.length === 1) {
        throw new BadRequestError('No updates provided');
      }

      const result = await client.query<{
        id: string;
        user_id: string;
        type: string;
        item_id: string;
        quantity: number;
        metadata: unknown;
        added_at: Date;
        updated_at: Date;
      }>(
        `UPDATE cart_items 
         SET ${updateFields.join(', ')}
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        params
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Cart item not found');
      }

      logger.info('Cart item updated', {
        userId,
        itemId,
      });

      return this.mapCartItem(result.rows[0]);
    });
  }

  /**
   * Remove item from cart
   */
  static async removeItem(userId: string, itemId: string): Promise<void> {
    return withTransaction(async (client) => {
      await this.ensureTable(client);

      const result = await client.query(
        `DELETE FROM cart_items 
         WHERE id = $1 AND user_id = $2`,
        [itemId, userId]
      );

      if (result.rowCount === 0) {
        throw new NotFoundError('Cart item not found');
      }

      logger.info('Cart item removed', {
        userId,
        itemId,
      });
    });
  }

  /**
   * Get user's cart items
   */
  static async getCartItems(userId: string): Promise<CartItem[]> {
    const pool = getDatabasePool();
    const client = await pool.connect();

    try {
      await this.ensureTable(client);

      const result = await client.query<{
        id: string;
        user_id: string;
        type: string;
        item_id: string;
        quantity: number;
        metadata: unknown;
        added_at: Date;
        updated_at: Date;
      }>(
        `SELECT * FROM cart_items 
         WHERE user_id = $1 
         ORDER BY added_at DESC`,
        [userId]
      );

      return result.rows.map((row) => this.mapCartItem(row));
    } finally {
      client.release();
    }
  }

  /**
   * Sync cart items (upsert multiple items)
   */
  static async syncCartItems(
    userId: string,
    items: Array<{
      id: string;
      type: string;
      itemId: string;
      quantity?: number;
      metadata?: Record<string, unknown>;
    }>
  ): Promise<CartItem[]> {
    return withTransaction(async (client) => {
      await this.ensureTable(client);

      // Delete existing items for this user
      await client.query(
        `DELETE FROM cart_items WHERE user_id = $1`,
        [userId]
      );

      // Insert new items
      if (items.length > 0) {
        const values: string[] = [];
        const params: (string | number | string)[] = [];
        let paramIndex = 1;

        for (const item of items) {
          const baseIndex = (paramIndex - 1) * 6;
          values.push(
            `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4}, $${baseIndex + 5}, $${baseIndex + 6}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
          );
          params.push(
            item.id,
            userId,
            item.type,
            item.itemId,
            item.quantity || 1,
            JSON.stringify(item.metadata || {})
          );
          paramIndex++;
        }

        await client.query(
          `INSERT INTO cart_items (
            id, user_id, type, item_id, quantity, metadata, added_at, updated_at
          ) VALUES ${values.join(', ')}`,
          params
        );
      }

      logger.info('Cart synced', {
        userId,
        itemCount: items.length,
      });

      // Return synced items directly from the transaction
      const result = await client.query<{
        id: string;
        user_id: string;
        type: string;
        item_id: string;
        quantity: number;
        metadata: unknown;
        added_at: Date;
        updated_at: Date;
      }>(
        `SELECT * FROM cart_items 
         WHERE user_id = $1 
         ORDER BY added_at DESC`,
        [userId]
      );

      return result.rows.map((row) => this.mapCartItem(row));
    });
  }

  /**
   * Clear user's cart
   */
  static async clearCart(userId: string): Promise<void> {
    return withTransaction(async (client) => {
      await this.ensureTable(client);

      await client.query(
        `DELETE FROM cart_items WHERE user_id = $1`,
        [userId]
      );

      logger.info('Cart cleared', {
        userId,
      });
    });
  }

  /**
   * Map database row to CartItem
   */
  private static mapCartItem(row: {
    id: string;
    user_id: string;
    type: string;
    item_id: string;
    quantity: number;
    metadata: unknown;
    added_at: Date;
    updated_at: Date;
  }): CartItem {
    return {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      itemId: row.item_id,
      quantity: row.quantity,
      metadata: typeof row.metadata === 'string' 
        ? JSON.parse(row.metadata) 
        : (row.metadata as Record<string, unknown>),
      addedAt: row.added_at,
      updatedAt: row.updated_at,
    };
  }
}

