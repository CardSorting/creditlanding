/**
 * Saved Address Service
 * Manages saved shipping addresses for users (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface SavedAddress {
  id: string;
  user_id: string;
  label?: string | null; // e.g., "Home", "Work"
  name: string;
  email: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone?: string | null;
  is_default: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSavedAddressInput {
  label?: string;
  name: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

export interface UpdateSavedAddressInput {
  label?: string;
  name?: string;
  email?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

export class SavedAddressService {
  /**
   * Initialize saved addresses table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping saved addresses table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS saved_addresses (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          label VARCHAR(100),
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          address_line1 VARCHAR(255) NOT NULL,
          address_line2 VARCHAR(255),
          city VARCHAR(100) NOT NULL,
          state VARCHAR(100) NOT NULL,
          postal_code VARCHAR(20) NOT NULL,
          country VARCHAR(100) NOT NULL DEFAULT 'US',
          phone VARCHAR(20),
          is_default BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_saved_addresses_user_id ON saved_addresses(user_id);
        CREATE INDEX IF NOT EXISTS idx_saved_addresses_user_default ON saved_addresses(user_id, is_default);
      `);
      logger.info('Saved addresses table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize saved_addresses table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Get all saved addresses for a user
   */
  static async getAddresses(userId: string): Promise<SavedAddress[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<SavedAddress>(
        `
        SELECT * FROM saved_addresses
        WHERE user_id = $1
        ORDER BY is_default DESC, created_at DESC
        `,
        [userId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get saved addresses', {
        error: error?.message,
        stack: error?.stack,
        userId,
      });
      throw new InternalServerError('Failed to retrieve saved addresses');
    }
  }

  /**
   * Get a saved address by ID
   */
  static async getAddress(addressId: string, userId: string): Promise<SavedAddress> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<SavedAddress>(
        `SELECT * FROM saved_addresses WHERE id = $1 AND user_id = $2`,
        [addressId, userId]
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Saved address not found');
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to get saved address', {
        error: error?.message,
        stack: error?.stack,
        addressId,
        userId,
      });
      throw new InternalServerError('Failed to retrieve saved address');
    }
  }

  /**
   * Create a new saved address
   */
  static async createAddress(
    userId: string,
    input: CreateSavedAddressInput
  ): Promise<SavedAddress> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // If this is set as default, unset other defaults
      if (input.isDefault) {
        await client.query(
          `UPDATE saved_addresses SET is_default = false WHERE user_id = $1`,
          [userId]
        );
      }

      const result = await client.query<SavedAddress>(
        `
        INSERT INTO saved_addresses (
          user_id, label, name, email, address_line1, address_line2,
          city, state, postal_code, country, phone, is_default
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
        `,
        [
          userId,
          input.label || null,
          input.name,
          input.email,
          input.addressLine1,
          input.addressLine2 || null,
          input.city,
          input.state,
          input.postalCode,
          input.country || 'US',
          input.phone || null,
          input.isDefault || false,
        ]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to create saved address', {
        error: error?.message,
        stack: error?.stack,
        userId,
      });
      throw new InternalServerError('Failed to create saved address');
    } finally {
      client.release();
    }
  }

  /**
   * Update a saved address
   */
  static async updateAddress(
    addressId: string,
    userId: string,
    input: UpdateSavedAddressInput
  ): Promise<SavedAddress> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Verify address exists and belongs to user
    await this.getAddress(addressId, userId);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // If setting as default, unset other defaults
      if (input.isDefault) {
        await client.query(
          `UPDATE saved_addresses SET is_default = false WHERE user_id = $1 AND id != $2`,
          [userId, addressId]
        );
      }

      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (input.label !== undefined) {
        updates.push(`label = $${paramIndex}`);
        params.push(input.label || null);
        paramIndex++;
      }
      if (input.name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        params.push(input.name);
        paramIndex++;
      }
      if (input.email !== undefined) {
        updates.push(`email = $${paramIndex}`);
        params.push(input.email);
        paramIndex++;
      }
      if (input.addressLine1 !== undefined) {
        updates.push(`address_line1 = $${paramIndex}`);
        params.push(input.addressLine1);
        paramIndex++;
      }
      if (input.addressLine2 !== undefined) {
        updates.push(`address_line2 = $${paramIndex}`);
        params.push(input.addressLine2 || null);
        paramIndex++;
      }
      if (input.city !== undefined) {
        updates.push(`city = $${paramIndex}`);
        params.push(input.city);
        paramIndex++;
      }
      if (input.state !== undefined) {
        updates.push(`state = $${paramIndex}`);
        params.push(input.state);
        paramIndex++;
      }
      if (input.postalCode !== undefined) {
        updates.push(`postal_code = $${paramIndex}`);
        params.push(input.postalCode);
        paramIndex++;
      }
      if (input.country !== undefined) {
        updates.push(`country = $${paramIndex}`);
        params.push(input.country);
        paramIndex++;
      }
      if (input.phone !== undefined) {
        updates.push(`phone = $${paramIndex}`);
        params.push(input.phone || null);
        paramIndex++;
      }
      if (input.isDefault !== undefined) {
        updates.push(`is_default = $${paramIndex}`);
        params.push(input.isDefault);
        paramIndex++;
      }

      if (updates.length === 0) {
        await client.query('COMMIT');
        return await this.getAddress(addressId, userId);
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(addressId);
      params.push(userId);

      const result = await client.query<SavedAddress>(
        `
        UPDATE saved_addresses
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1}
        RETURNING *
        `,
        params
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error: any) {
      await client.query('ROLLBACK');
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to update saved address', {
        error: error?.message,
        stack: error?.stack,
        addressId,
        userId,
      });
      throw new InternalServerError('Failed to update saved address');
    } finally {
      client.release();
    }
  }

  /**
   * Delete a saved address
   */
  static async deleteAddress(addressId: string, userId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Verify address exists and belongs to user
    await this.getAddress(addressId, userId);

    try {
      await pool.query(
        `DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2`,
        [addressId, userId]
      );
      logger.info('Saved address deleted', { addressId, userId });
    } catch (error: any) {
      logger.error('Failed to delete saved address', {
        error: error?.message,
        stack: error?.stack,
        addressId,
        userId,
      });
      throw new InternalServerError('Failed to delete saved address');
    }
  }

  /**
   * Get default address for a user
   */
  static async getDefaultAddress(userId: string): Promise<SavedAddress | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<SavedAddress>(
        `SELECT * FROM saved_addresses WHERE user_id = $1 AND is_default = true LIMIT 1`,
        [userId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get default address', {
        error: error?.message,
        stack: error?.stack,
        userId,
      });
      throw new InternalServerError('Failed to retrieve default address');
    }
  }
}

