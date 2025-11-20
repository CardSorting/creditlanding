/**
 * Abandoned Cart Service
 * Tracks and recovers abandoned checkout sessions (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { CheckoutSessionService } from './checkoutSessionService';
import { CheckoutSession } from '../types/checkout';

export interface AbandonedCart {
  checkoutSessionId: string;
  userId: string;
  designSetId: string;
  abandonedAt: Date;
  lastActivityAt: Date;
  recoveryEmailSent: boolean;
  recoveryEmailSentAt?: Date | null;
  recovered: boolean;
  recoveredAt?: Date | null;
}

export class AbandonedCartService {
  /**
   * Initialize abandoned carts table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping abandoned carts table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS abandoned_carts (
          checkout_session_id UUID PRIMARY KEY REFERENCES checkout_sessions(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          design_set_id UUID NOT NULL,
          abandoned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          recovery_email_sent BOOLEAN NOT NULL DEFAULT false,
          recovery_email_sent_at TIMESTAMP WITH TIME ZONE,
          recovered BOOLEAN NOT NULL DEFAULT false,
          recovered_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_user_id ON abandoned_carts(user_id);
        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_recovered ON abandoned_carts(recovered);
        CREATE INDEX IF NOT EXISTS idx_abandoned_carts_abandoned_at ON abandoned_carts(abandoned_at DESC);
      `);
      logger.info('Abandoned carts table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize abandoned_carts table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Mark checkout session as abandoned
   */
  static async markAbandoned(checkoutSessionId: string, userId: string, designSetId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `
        INSERT INTO abandoned_carts (checkout_session_id, user_id, design_set_id, abandoned_at, last_activity_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (checkout_session_id) DO UPDATE SET
          last_activity_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        `,
        [checkoutSessionId, userId, designSetId]
      );

      logger.debug('Cart marked as abandoned', { checkoutSessionId, userId });
    } catch (error: any) {
      logger.error('Failed to mark cart as abandoned', {
        error: error?.message,
        stack: error?.stack,
        checkoutSessionId,
      });
      throw new InternalServerError('Failed to mark cart as abandoned');
    }
  }

  /**
   * Get abandoned carts ready for recovery email
   */
  static async getCartsForRecovery(hoursAbandoned: number = 24, limit: number = 100): Promise<AbandonedCart[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<AbandonedCart>(
        `
        SELECT ac.*
        FROM abandoned_carts ac
        INNER JOIN checkout_sessions cs ON cs.id = ac.checkout_session_id
        WHERE ac.recovered = false
        AND ac.recovery_email_sent = false
        AND ac.abandoned_at < NOW() - INTERVAL '${hoursAbandoned} hours'
        AND cs.expires_at > NOW()
        ORDER BY ac.abandoned_at ASC
        LIMIT $1
        `,
        [limit]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get carts for recovery', {
        error: error?.message,
        stack: error?.stack,
        hoursAbandoned,
      });
      throw new InternalServerError('Failed to retrieve carts for recovery');
    }
  }

  /**
   * Mark recovery email as sent
   */
  static async markRecoveryEmailSent(checkoutSessionId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `
        UPDATE abandoned_carts
        SET recovery_email_sent = true, recovery_email_sent_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE checkout_session_id = $1
        `,
        [checkoutSessionId]
      );
    } catch (error: any) {
      logger.error('Failed to mark recovery email as sent', {
        error: error?.message,
        stack: error?.stack,
        checkoutSessionId,
      });
      throw new InternalServerError('Failed to mark recovery email as sent');
    }
  }

  /**
   * Mark cart as recovered
   */
  static async markRecovered(checkoutSessionId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(
        `
        UPDATE abandoned_carts
        SET recovered = true, recovered_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE checkout_session_id = $1
        `,
        [checkoutSessionId]
      );
    } catch (error: any) {
      logger.error('Failed to mark cart as recovered', {
        error: error?.message,
        stack: error?.stack,
        checkoutSessionId,
      });
      throw new InternalServerError('Failed to mark cart as recovered');
    }
  }

  /**
   * Get abandoned carts for a user
   */
  static async getUserAbandonedCarts(userId: string): Promise<AbandonedCart[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<AbandonedCart>(
        `
        SELECT ac.*
        FROM abandoned_carts ac
        INNER JOIN checkout_sessions cs ON cs.id = ac.checkout_session_id
        WHERE ac.user_id = $1
        AND ac.recovered = false
        AND cs.expires_at > NOW()
        ORDER BY ac.abandoned_at DESC
        `,
        [userId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get user abandoned carts', {
        error: error?.message,
        stack: error?.stack,
        userId,
      });
      throw new InternalServerError('Failed to retrieve user abandoned carts');
    }
  }
}

