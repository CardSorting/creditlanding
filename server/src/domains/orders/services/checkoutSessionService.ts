/**
 * Checkout Session Service
 * Manages checkout sessions for order flow (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import {
  CheckoutSession,
  CreateCheckoutSessionInput,
  UpdateCheckoutSessionInput,
} from '../types/checkout';

export class CheckoutSessionService {
  /**
   * Initialize checkout sessions table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping checkout sessions table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS checkout_sessions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          design_set_id UUID NOT NULL,
          step VARCHAR(20) NOT NULL DEFAULT 'information' CHECK (step IN ('information', 'review', 'confirmation')),
          variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
          quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
          shipping_name VARCHAR(255),
          shipping_email VARCHAR(255),
          shipping_address_line1 VARCHAR(255),
          shipping_address_line2 VARCHAR(255),
          shipping_city VARCHAR(100),
          shipping_state VARCHAR(100),
          shipping_postal_code VARCHAR(20),
          shipping_country VARCHAR(100) DEFAULT 'US',
          shipping_phone VARCHAR(20),
          notes TEXT,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '1 hour'),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_id ON checkout_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_design_set_id ON checkout_sessions(design_set_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_expires_at ON checkout_sessions(expires_at);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_design ON checkout_sessions(user_id, design_set_id);
      `);
      logger.info('Checkout sessions table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize checkout_sessions table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a new checkout session
   */
  static async createSession(
    userId: string,
    input: CreateCheckoutSessionInput
  ): Promise<CheckoutSession> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Validate input
    if (!input.designSetId) {
      throw new BadRequestError('Design set ID is required');
    }

    if (!['alpha', 'beta', 'both'].includes(input.variantType)) {
      throw new BadRequestError('Variant type must be "alpha", "beta", or "both"');
    }

    const quantity = input.quantity || 1;
    if (quantity < 1 || quantity > 10) {
      throw new BadRequestError('Quantity must be between 1 and 10');
    }

    // Delete any existing sessions for this user and design set
    await pool.query(
      `DELETE FROM checkout_sessions WHERE user_id = $1 AND design_set_id = $2`,
      [userId, input.designSetId]
    );

    try {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1); // Session expires in 1 hour

      const result = await pool.query<CheckoutSession>(
        `
        INSERT INTO checkout_sessions (
          user_id, design_set_id, step, variant_type, quantity, expires_at
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `,
        [userId, input.designSetId, 'information', input.variantType, quantity, expiresAt]
      );

      const session = result.rows[0];
      logger.info('Checkout session created', {
        sessionId: session.id,
        userId,
        designSetId: input.designSetId,
      });

      return session;
    } catch (error: any) {
      logger.error('Failed to create checkout session', {
        error: error?.message,
        stack: error?.stack,
        userId,
        designSetId: input.designSetId,
      });
      throw new InternalServerError('Failed to create checkout session');
    }
  }

  /**
   * Get a checkout session by ID
   */
  static async getSession(sessionId: string, userId: string): Promise<CheckoutSession> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<CheckoutSession>(
        `
        SELECT * FROM checkout_sessions
        WHERE id = $1 AND user_id = $2
        `,
        [sessionId, userId]
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Checkout session not found');
      }

      const session = result.rows[0];

      // Check if session has expired
      if (new Date(session.expires_at) < new Date()) {
        await this.deleteSession(sessionId, userId);
        throw new BadRequestError('Checkout session has expired');
      }

      return session;
    } catch (error: any) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        throw error;
      }
      logger.error('Failed to get checkout session', {
        error: error?.message,
        stack: error?.stack,
        sessionId,
        userId,
      });
      throw new InternalServerError('Failed to retrieve checkout session');
    }
  }

  /**
   * Get active session for user and design set
   */
  static async getActiveSession(
    userId: string,
    designSetId: string
  ): Promise<CheckoutSession | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<CheckoutSession>(
        `
        SELECT * FROM checkout_sessions
        WHERE user_id = $1 AND design_set_id = $2 AND expires_at > CURRENT_TIMESTAMP
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [userId, designSetId]
      );

      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get active checkout session', {
        error: error?.message,
        stack: error?.stack,
        userId,
        designSetId,
      });
      throw new InternalServerError('Failed to retrieve checkout session');
    }
  }

  /**
   * Update a checkout session
   */
  static async updateSession(
    sessionId: string,
    userId: string,
    input: UpdateCheckoutSessionInput
  ): Promise<CheckoutSession> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    // Verify session exists and belongs to user
    await this.getSession(sessionId, userId);

    try {
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (input.step !== undefined) {
        updates.push(`step = $${paramIndex}`);
        params.push(input.step);
        paramIndex++;
      }

      if (input.variantType !== undefined) {
        updates.push(`variant_type = $${paramIndex}`);
        params.push(input.variantType);
        paramIndex++;
      }

      if (input.quantity !== undefined) {
        if (input.quantity < 1 || input.quantity > 10) {
          throw new BadRequestError('Quantity must be between 1 and 10');
        }
        updates.push(`quantity = $${paramIndex}`);
        params.push(input.quantity);
        paramIndex++;
      }

      if (input.shippingName !== undefined) {
        updates.push(`shipping_name = $${paramIndex}`);
        params.push(input.shippingName);
        paramIndex++;
      }

      if (input.shippingEmail !== undefined) {
        updates.push(`shipping_email = $${paramIndex}`);
        params.push(input.shippingEmail);
        paramIndex++;
      }

      if (input.shippingAddressLine1 !== undefined) {
        updates.push(`shipping_address_line1 = $${paramIndex}`);
        params.push(input.shippingAddressLine1);
        paramIndex++;
      }

      if (input.shippingAddressLine2 !== undefined) {
        updates.push(`shipping_address_line2 = $${paramIndex}`);
        params.push(input.shippingAddressLine2 || null);
        paramIndex++;
      }

      if (input.shippingCity !== undefined) {
        updates.push(`shipping_city = $${paramIndex}`);
        params.push(input.shippingCity);
        paramIndex++;
      }

      if (input.shippingState !== undefined) {
        updates.push(`shipping_state = $${paramIndex}`);
        params.push(input.shippingState);
        paramIndex++;
      }

      if (input.shippingPostalCode !== undefined) {
        updates.push(`shipping_postal_code = $${paramIndex}`);
        params.push(input.shippingPostalCode);
        paramIndex++;
      }

      if (input.shippingCountry !== undefined) {
        updates.push(`shipping_country = $${paramIndex}`);
        params.push(input.shippingCountry);
        paramIndex++;
      }

      if (input.shippingPhone !== undefined) {
        updates.push(`shipping_phone = $${paramIndex}`);
        params.push(input.shippingPhone || null);
        paramIndex++;
      }

      if (input.notes !== undefined) {
        updates.push(`notes = $${paramIndex}`);
        params.push(input.notes || null);
        paramIndex++;
      }

      if (updates.length === 0) {
        return await this.getSession(sessionId, userId);
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      params.push(sessionId);
      params.push(userId);

      const result = await pool.query<CheckoutSession>(
        `
        UPDATE checkout_sessions
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1}
        RETURNING *
        `,
        params
      );

      logger.info('Checkout session updated', {
        sessionId,
        userId,
        updates: Object.keys(input),
      });

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError || error instanceof BadRequestError) {
        throw error;
      }
      logger.error('Failed to update checkout session', {
        error: error?.message,
        stack: error?.stack,
        sessionId,
        userId,
      });
      throw new InternalServerError('Failed to update checkout session');
    }
  }

  /**
   * Delete a checkout session
   */
  static async deleteSession(sessionId: string, userId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `DELETE FROM checkout_sessions WHERE id = $1 AND user_id = $2`,
        [sessionId, userId]
      );
      logger.info('Checkout session deleted', { sessionId, userId });
    } catch (error: any) {
      logger.error('Failed to delete checkout session', {
        error: error?.message,
        stack: error?.stack,
        sessionId,
        userId,
      });
      throw new InternalServerError('Failed to delete checkout session');
    }
  }

  /**
   * Clean up expired sessions (should be run periodically)
   */
  static async cleanupExpiredSessions(): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query(
        `DELETE FROM checkout_sessions WHERE expires_at < CURRENT_TIMESTAMP RETURNING id`
      );
      const deletedCount = result.rows.length;
      logger.info('Expired checkout sessions cleaned up', { count: deletedCount });
      return deletedCount;
    } catch (error: any) {
      logger.error('Failed to cleanup expired checkout sessions', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to cleanup expired sessions');
    }
  }
}

