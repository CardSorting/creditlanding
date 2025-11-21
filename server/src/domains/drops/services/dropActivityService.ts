/**
 * Drop Activity Service
 * Tracks NFT-style activity feed for ownership tokens
 * Similar to OpenSea activity feed
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ActivityRecord, ActivityLogInput, ActivityType, ActivityOptions, PaginationOptions } from '../types';
import { getDatabasePool } from '../utils/database';
import { stringifyMetadata, parseMetadata } from '../utils/database';
import { QueryBuilder } from '../utils/queryBuilder';
import { withServiceErrorHandling, parseCount } from '../utils/serviceHelpers';
import { PAGINATION } from '../constants';

// Re-export types for backward compatibility
export type { ActivityType, ActivityRecord, ActivityLogInput };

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
          stringifyMetadata(input.metadata),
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
    options?: PaginationOptions
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    const pool = getDatabasePool();
    const limit = options?.limit || PAGINATION.ACTIVITY_LIMIT;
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
        metadata: parseMetadata(activity.metadata),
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
    options?: PaginationOptions
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    const pool = getDatabasePool();
    const limit = options?.limit || PAGINATION.ACTIVITY_LIMIT;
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
        metadata: parseMetadata(activity.metadata),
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
    options?: ActivityOptions
  ): Promise<{
    activities: ActivityRecord[];
    total: number;
  }> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
      const limit = options?.limit || PAGINATION.ACTIVITY_LIMIT;
      const offset = options?.offset || 0;

      // Build WHERE clause using QueryBuilder
      const builder = QueryBuilder.create()
        .equals('activity_type', options?.activityType, true);

      const whereClause = builder.buildWhere();
      const params = builder.getParams();

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_activities
          ${whereClause}
        `,
        params
      );

      const total = parseCount(countResult.rows);

      // Get activities
      const result = await pool.query<ActivityRecord>(
        `
          SELECT *
          FROM drop_ownership_activities
          ${whereClause}
          ORDER BY created_at DESC
          LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `,
        [...params, limit, offset]
      );

      // Parse metadata JSON
      const activities = result.rows.map(activity => ({
        ...activity,
        metadata: parseMetadata(activity.metadata),
      }));

      return { activities, total };
    }, { operation: 'get recent activity' });
  }
}

