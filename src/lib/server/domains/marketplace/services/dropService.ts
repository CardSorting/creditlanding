/**
 * Drop Service
 * Handles scarce sales drop logic, validation, and status management
 * 
 * Based on successful drop strategies:
 * - Scarcity and exclusivity (limited stock)
 * - Scheduled release times (build anticipation)
 * - Countdown timers (create urgency)
 * - Teaser campaigns (generate buzz)
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type DropStatus = 'upcoming' | 'live' | 'ended';

export interface DropConfig {
  dropStartTime: Date;
  dropEndTime?: Date | null;
  stockLimit: number; // Required for drops (scarcity)
  dropTeaser?: string;
}

export interface DropInfo {
  isDrop: boolean;
  dropStartTime?: Date | null;
  dropEndTime?: Date | null;
  dropStatus?: DropStatus | null;
  dropTeaser?: string | null;
  stockLimit?: number | null;
  stockAvailable?: number | null;
  timeUntilStart?: number | null; // milliseconds until start
  timeUntilEnd?: number | null; // milliseconds until end
  isLive: boolean;
  canPurchase: boolean;
}

/**
 * Service for managing scarce sales drops
 */
export class DropService {
  /**
   * Minimum time in advance a drop can be scheduled (1 hour)
   */
  private static readonly MIN_SCHEDULE_ADVANCE_MS = 60 * 60 * 1000;

  /**
   * Maximum time in advance a drop can be scheduled (90 days)
   */
  private static readonly MAX_SCHEDULE_ADVANCE_MS = 90 * 24 * 60 * 60 * 1000;

  /**
   * Minimum stock limit for drops (creates scarcity)
   */
  private static readonly MIN_DROP_STOCK = 1;

  /**
   * Maximum stock limit for drops (maintains exclusivity)
   */
  private static readonly MAX_DROP_STOCK = 10000;

  /**
   * Validate drop configuration
   */
  static validateDropConfig(config: DropConfig): void {
    const now = new Date();
    const startTime = new Date(config.dropStartTime);

    // Validate start time is in the future
    if (startTime <= now) {
      throw new BadRequestError('Drop start time must be in the future');
    }

    // Validate minimum advance notice (1 hour)
    const timeUntilStart = startTime.getTime() - now.getTime();
    if (timeUntilStart < this.MIN_SCHEDULE_ADVANCE_MS) {
      throw new BadRequestError(
        `Drop must be scheduled at least ${this.MIN_SCHEDULE_ADVANCE_MS / (60 * 1000)} minutes in advance`
      );
    }

    // Validate maximum advance notice (90 days)
    if (timeUntilStart > this.MAX_SCHEDULE_ADVANCE_MS) {
      throw new BadRequestError('Drop cannot be scheduled more than 90 days in advance');
    }

    // Validate end time if provided
    if (config.dropEndTime) {
      const endTime = new Date(config.dropEndTime);
      if (endTime <= startTime) {
        throw new BadRequestError('Drop end time must be after start time');
      }
    }

    // Validate stock limit (required for drops)
    if (!config.stockLimit || config.stockLimit < this.MIN_DROP_STOCK) {
      throw new BadRequestError(
        `Drop must have a stock limit of at least ${this.MIN_DROP_STOCK} (scarcity requirement)`
      );
    }

    if (config.stockLimit > this.MAX_DROP_STOCK) {
      throw new BadRequestError(
        `Drop stock limit cannot exceed ${this.MAX_DROP_STOCK} (maintains exclusivity)`
      );
    }

    // Validate teaser length
    if (config.dropTeaser && config.dropTeaser.length > 1000) {
      throw new BadRequestError('Drop teaser cannot exceed 1000 characters');
    }
  }

  /**
   * Calculate drop status based on current time and drop times
   */
  static calculateDropStatus(
    dropStartTime: Date | null,
    dropEndTime: Date | null,
    stockAvailable: number | null,
    stockLimit: number | null
  ): DropStatus | null {
    if (!dropStartTime) {
      return null;
    }

    const now = new Date();
    const start = new Date(dropStartTime);
    const end = dropEndTime ? new Date(dropEndTime) : null;

    // Check if ended (past end time or sold out)
    if (end && now > end) {
      return 'ended';
    }

    // Check if sold out (for drops, stock limit is required)
    if (stockLimit !== null && stockLimit > 0) {
      if (stockAvailable === null || stockAvailable <= 0) {
        return 'ended';
      }
    }

    // Check if live (after start time, before end time if set)
    if (now >= start) {
      if (!end || now <= end) {
        return 'live';
      }
    }

    // Otherwise upcoming
    return 'upcoming';
  }

  /**
   * Get drop information with calculated status and timing
   */
  static getDropInfo(
    listing: {
      is_drop?: boolean;
      drop_start_time?: Date | null;
      drop_end_time?: Date | null;
      drop_status?: string | null;
      drop_teaser?: string | null;
      stock_limit?: number | null;
      stock_available?: number | null;
    }
  ): DropInfo {
    const isDrop = listing.is_drop === true;
    
    if (!isDrop) {
      return {
        isDrop: false,
        isLive: false,
        canPurchase: true, // Regular listings can be purchased anytime
      };
    }

    const dropStartTime = listing.drop_start_time ? new Date(listing.drop_start_time) : null;
    const dropEndTime = listing.drop_end_time ? new Date(listing.drop_end_time) : null;
    const stockLimit = listing.stock_limit ?? null;
    const stockAvailable = listing.stock_available ?? null;

    // Calculate current status
    const calculatedStatus = this.calculateDropStatus(
      dropStartTime,
      dropEndTime,
      stockAvailable,
      stockLimit
    );

    const now = new Date();
    const timeUntilStart = dropStartTime ? Math.max(0, dropStartTime.getTime() - now.getTime()) : null;
    const timeUntilEnd = dropEndTime ? Math.max(0, dropEndTime.getTime() - now.getTime()) : null;

    const isLive = calculatedStatus === 'live';
    const canPurchase = isLive && (stockAvailable === null || stockAvailable > 0);

    return {
      isDrop: true,
      dropStartTime,
      dropEndTime,
      dropStatus: calculatedStatus,
      dropTeaser: listing.drop_teaser ?? null,
      stockLimit,
      stockAvailable,
      timeUntilStart,
      timeUntilEnd,
      isLive,
      canPurchase,
    };
  }

  /**
   * Update drop status for a listing (call periodically to update statuses)
   */
  static async updateDropStatus(
    listingId: string,
    client: PoolClient
  ): Promise<DropStatus | null> {
    const result = await client.query<{
      is_drop: boolean;
      drop_start_time: Date | null;
      drop_end_time: Date | null;
      stock_limit: number | null;
      stock_available: number | null;
    }>(
      `SELECT is_drop, drop_start_time, drop_end_time, stock_limit, stock_available
       FROM marketplace_listings
       WHERE id = $1`,
      [listingId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const listing = result.rows[0];
    if (!listing.is_drop) {
      return null;
    }

    const newStatus = this.calculateDropStatus(
      listing.drop_start_time,
      listing.drop_end_time,
      listing.stock_available,
      listing.stock_limit
    );

    if (newStatus) {
      await client.query(
        `UPDATE marketplace_listings
         SET drop_status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [newStatus, listingId]
      );
    }

    return newStatus;
  }

  /**
   * Batch update drop statuses for all active drops
   * Call this periodically (e.g., every minute via cron job)
   */
  static async updateAllDropStatuses(client?: PoolClient): Promise<number> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = client ? undefined : neonDatabase.getPool();
    const queryClient = client || (pool ? await pool.connect() : null);

    if (!queryClient) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Get all active drops
      const result = await queryClient.query<{
        id: string;
        drop_start_time: Date | null;
        drop_end_time: Date | null;
        stock_limit: number | null;
        stock_available: number | null;
      }>(
        `SELECT id, drop_start_time, drop_end_time, stock_limit, stock_available
         FROM marketplace_listings
         WHERE is_drop = true
         AND (drop_status IS NULL OR drop_status != 'ended')`
      );

      let updatedCount = 0;
      const now = new Date();

      for (const listing of result.rows) {
        const newStatus = this.calculateDropStatus(
          listing.drop_start_time,
          listing.drop_end_time,
          listing.stock_available,
          listing.stock_limit
        );

        if (newStatus) {
          await queryClient.query(
            `UPDATE marketplace_listings
             SET drop_status = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2 AND (drop_status IS NULL OR drop_status != $1)`,
            [newStatus, listing.id]
          );
          updatedCount++;
        }
      }

      logger.info(`Updated ${updatedCount} drop statuses`);
      return updatedCount;
    } finally {
      if (!client && queryClient && 'release' in queryClient) {
        queryClient.release();
      }
    }
  }

  /**
   * Validate that a drop can be purchased (is live and has stock)
   */
  static validateDropPurchase(dropInfo: DropInfo): void {
    if (!dropInfo.isDrop) {
      return; // Not a drop, skip validation
    }

    if (!dropInfo.isLive) {
      if (dropInfo.dropStatus === 'upcoming') {
        throw new BadRequestError(
          `This drop hasn't started yet. It goes live at ${dropInfo.dropStartTime?.toISOString()}`
        );
      }
      if (dropInfo.dropStatus === 'ended') {
        throw new BadRequestError('This drop has ended');
      }
      throw new BadRequestError('This drop is not currently available for purchase');
    }

    if (!dropInfo.canPurchase) {
      if (dropInfo.stockAvailable !== null && dropInfo.stockAvailable <= 0) {
        throw new BadRequestError('This drop is sold out');
      }
      throw new BadRequestError('This drop is not available for purchase');
    }
  }
}

