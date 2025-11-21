/**
 * Drop Activity Service
 * Tracks NFT-style activity feed for ownership tokens
 * Similar to OpenSea activity feed
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type ActivityType = 'mint' | 'transfer' | 'list' | 'sale' | 'cancel' | 'offer';

export interface ActivityRecord {
  id: string;
  ownershipId: string;
  activityType: ActivityType;
  actorId: string;
  relatedUserId: string | null;
  price: number | null;
  createdAt: Date;
  metadata: any | null;
}

export interface ActivityLogInput {
  ownershipId: string;
  activityType: ActivityType;
  actorId: string;
  relatedUserId?: string | null;
  price?: number | null;
  metadata?: any;
}

/**
 * Service for tracking drop ownership activities
 */
export class DropActivityService {
  /**
   * Log an activity (internal use - called by other services)
   */
  static async logActivity(
    client: PoolClient,
    input: ActivityLogInput
  ): Promise<void> {
    try {
      await client.query(
        `
          INSERT INTO drop_ownership_activities (
            ownership_id, activity_type, actor_id, related_user_id, price, metadata
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          input.ownershipId,
          input.activityType,
          input.actorId,
          input.relatedUserId || null,
          input.price || null,
          input.metadata ? JSON.stringify(input.metadata) : null,
        ]
      );
    } catch (error: any) {
      logger.error('Failed to log activity', {
        error: error?.message,
        input,
      });
      // Don't throw - activity logging shouldn't break main operations
    }
  }

  /**
   * Get activity feed for a specific token
   */
  static async getTokenActivity(
    tokenId: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          WHERE ownership_id = $1
        `,
        [tokenId]
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get activities
      const result = await pool.query<ActivityRecord>(
        `
          SELECT *
          FROM drop_ownership_activities
          WHERE ownership_id = $1
          ORDER BY created_at DESC
          LIMIT $2 OFFSET $3
        `,
        [tokenId, limit, offset]
      );

      // Parse metadata JSON
      const activities = result.rows.map(activity => ({
        ...activity,
        metadata: typeof activity.metadata === 'string' 
          ? JSON.parse(activity.metadata) 
          : activity.metadata,
      }));

      return { activities, total };
    } catch (error: any) {
      logger.error('Failed to get token activity', {
        error: error?.message,
        tokenId,
      });
      throw new InternalServerError('Failed to retrieve activity feed');
    }
  }

  /**
   * Get user's activity feed
   */
  static async getUserActivity(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          WHERE actor_id = $1 OR related_user_id = $1
        `,
        [userId]
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get activities
      const result = await pool.query<ActivityRecord>(
        `
          SELECT *
          FROM drop_ownership_activities
          WHERE actor_id = $1 OR related_user_id = $1
          ORDER BY created_at DESC
          LIMIT $2 OFFSET $3
        `,
        [userId, limit, offset]
      );

      // Parse metadata JSON
      const activities = result.rows.map(activity => ({
        ...activity,
        metadata: typeof activity.metadata === 'string' 
          ? JSON.parse(activity.metadata) 
          : activity.metadata,
      }));

      return { activities, total };
    } catch (error: any) {
      logger.error('Failed to get user activity', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to retrieve activity feed');
    }
  }

  /**
   * Get recent activity across all tokens (global feed)
   */
  static async getRecentActivity(
    options?: {
      limit?: number;
      offset?: number;
      activityType?: ActivityType;
    }
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      let whereClause = '';
      const params: any[] = [];
      let paramIndex = 1;

      if (options?.activityType) {
        whereClause = `WHERE activity_type = $${paramIndex}`;
        params.push(options.activityType);
        paramIndex++;
      }

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          ${whereClause}
        `,
        params
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get activities
      const result = await pool.query<ActivityRecord>(
        `
          SELECT *
          FROM drop_ownership_activities
          ${whereClause}
          ORDER BY created_at DESC
          LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `,
        [...params, limit, offset]
      );

      // Parse metadata JSON
      const activities = result.rows.map(activity => ({
        ...activity,
        metadata: typeof activity.metadata === 'string' 
          ? JSON.parse(activity.metadata) 
          : activity.metadata,
      }));

      return { activities, total };
    } catch (error: any) {
      logger.error('Failed to get recent activity', {
        error: error?.message,
      });
      throw new InternalServerError('Failed to retrieve activity feed');
    }
  }
}

