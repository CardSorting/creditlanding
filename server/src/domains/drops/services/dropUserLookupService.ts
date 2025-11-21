/**
 * Drop User Lookup Service
 * Provides user lookup functionality for transfers
 * Validates recipient users exist and returns user info
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { stackServerApp } from '../../../infrastructure/auth/stackServerApp';

export interface UserLookupResult {
  userId: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  exists: boolean;
}

/**
 * Service for user lookup and validation
 */
export class DropUserLookupService {
  /**
   * Lookup user by ID (validates user exists)
   * Uses Stack Auth to verify user exists
   */
  static async lookupUserById(userId: string): Promise<UserLookupResult | null> {
    try {
      // Try to get user from Stack Auth
      // Note: Stack Auth doesn't have a direct getUserById, so we'll check via database
      // For now, we'll validate by checking if user has any activity in our system
      const pool = neonDatabase.getPool();
      if (!pool) {
        throw new InternalServerError('Database pool not available');
      }

      // Check if user exists by looking for any record of them
      // Check credit_wallets table (all users should have a wallet)
      const result = await pool.query<{ user_id: string }>(
        `
          SELECT user_id
          FROM credit_wallets
          WHERE user_id = $1
          LIMIT 1
        `,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      // Try to get user info from Stack Auth if possible
      // Since we can't directly query Stack Auth by ID, we'll return basic info
      // The frontend can display the user ID, and we'll validate existence
      return {
        userId,
        email: null, // Would need Stack Auth API to get this
        displayName: null,
        username: null,
        exists: true,
      };
    } catch (error: any) {
      logger.error('Failed to lookup user', {
        error: error?.message,
        userId,
      });
      return null;
    }
  }

  /**
   * Search users by username/email (for transfer recipient search)
   * This is a simplified version - in production, you'd want a proper user search API
   */
  static async searchUsers(query: string, limit: number = 10): Promise<UserLookupResult[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Search in marketplace_listings for seller handles (denormalized user info)
      // This gives us users who have created listings
      const searchPattern = `%${query.toLowerCase()}%`;
      const result = await pool.query<{
        seller_id: string;
        seller_handle: string | null;
      }>(
        `
          SELECT DISTINCT seller_id, seller_handle
          FROM marketplace_listings
          WHERE LOWER(seller_handle) LIKE $1
          LIMIT $2
        `,
        [searchPattern, limit]
      );

      return result.rows.map(row => ({
        userId: row.seller_id,
        email: null,
        displayName: row.seller_handle,
        username: row.seller_handle,
        exists: true,
      }));
    } catch (error: any) {
      logger.error('Failed to search users', {
        error: error?.message,
        query,
      });
      return [];
    }
  }

  /**
   * Validate that a user exists and is valid for transfers
   */
  static async validateRecipient(userId: string): Promise<boolean> {
    const user = await this.lookupUserById(userId);
    return user !== null && user.exists;
  }
}

