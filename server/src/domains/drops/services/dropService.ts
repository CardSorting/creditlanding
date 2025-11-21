/**
 * Drop Service
 * Handles scarce sales drop logic, validation, and status management
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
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
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';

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
  // NFT-style metadata
  collectionName?: string | null;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  traits?: Array<{ trait_type: string; value: string }> | null;
}

/**
 * Service for managing scarce sales drops
 * SEPARATED FROM MARKETPLACE DOMAIN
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
   * Validate drop configuration
   */
  static validateDropConfig(config: DropConfig): void {
    const now = new Date();
    const startTime = config.dropStartTime;

    // Start time must be in the future
    if (startTime <= now) {
      throw new BadRequestError('Drop start time must be in the future');
    }

    // Minimum advance notice (1 hour)
    const timeUntilStart = startTime.getTime() - now.getTime();
    if (timeUntilStart < this.MIN_SCHEDULE_ADVANCE_MS) {
      throw new BadRequestError(
        `Drop must be scheduled at least 1 hour in advance. Earliest available: ${new Date(now.getTime() + this.MIN_SCHEDULE_ADVANCE_MS).toISOString()}`
      );
    }

    // Maximum advance notice (90 days)
    if (timeUntilStart > this.MAX_SCHEDULE_ADVANCE_MS) {
      throw new BadRequestError('Drop cannot be scheduled more than 90 days in advance');
    }

    // End time validation
    if (config.dropEndTime) {
      if (config.dropEndTime <= startTime) {
        throw new BadRequestError('Drop end time must be after start time');
      }
    }

    // Stock limit validation
    if (!config.stockLimit || config.stockLimit < 1) {
      throw new BadRequestError('Stock limit is required for drops (minimum 1)');
    }

    if (config.stockLimit > 10000) {
      throw new BadRequestError('Stock limit cannot exceed 10,000 units');
    }
  }

  /**
   * Calculate drop status based on current time and stock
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

    // Check if ended (stock sold out or end time passed)
    if (stockLimit !== null && stockAvailable !== null && stockAvailable <= 0) {
      return 'ended';
    }

    if (dropEndTime && now > dropEndTime) {
      return 'ended';
    }

    // Check if live (started and not ended)
    if (now >= dropStartTime) {
      return 'live';
    }

    // Otherwise upcoming
    return 'upcoming';
  }

  /**
   * Validate that a drop can be purchased
   */
  static validateDropPurchase(dropInfo: DropInfo): void {
    if (!dropInfo.isDrop) {
      return; // Not a drop, no validation needed
    }

    if (!dropInfo.isLive) {
      throw new BadRequestError('This drop is not yet live');
    }

    if (!dropInfo.canPurchase) {
      throw new BadRequestError('This drop cannot be purchased at this time');
    }

    if (dropInfo.stockAvailable !== null && dropInfo.stockAvailable <= 0) {
      throw new BadRequestError('This drop is sold out');
    }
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
      drop_collection_name?: string | null;
      drop_rarity?: string | null;
      drop_traits?: any | null;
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

    // Parse traits from JSONB if present
    let traits: Array<{ trait_type: string; value: string }> | null = null;
    if (listing.drop_traits) {
      try {
        if (typeof listing.drop_traits === 'string') {
          traits = JSON.parse(listing.drop_traits);
        } else if (Array.isArray(listing.drop_traits)) {
          traits = listing.drop_traits;
        }
      } catch (e) {
        logger.warn('Failed to parse drop_traits JSON', e);
      }
    }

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
      collectionName: listing.drop_collection_name ?? null,
      rarity: (listing.drop_rarity as 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null) ?? null,
      traits,
    };
  }

  /**
   * Update drop status for a listing (call periodically to update statuses)
   * Note: Drops are stored in marketplace_listings table but managed by drops domain
   */
  static async updateDropStatus(
    client: PoolClient,
    listingId: string
  ): Promise<boolean> {
    try {
      // Get listing with drop info
      const result = await client.query<{
        id: string;
        is_drop: boolean;
        drop_start_time: Date | null;
        drop_end_time: Date | null;
        stock_limit: number | null;
        stock_available: number | null;
        drop_status: string | null;
      }>(
        `
          SELECT 
            id,
            is_drop,
            drop_start_time,
            drop_end_time,
            stock_limit,
            stock_available,
            drop_status
          FROM marketplace_listings
          WHERE id = $1 AND is_drop = true AND deleted_at IS NULL
        `,
        [listingId]
      );

      if (result.rows.length === 0) {
        return false;
      }

      const listing = result.rows[0];
      const newStatus = this.calculateDropStatus(
        listing.drop_start_time,
        listing.drop_end_time,
        listing.stock_available,
        listing.stock_limit
      );

      // Only update if status changed
      if (newStatus && newStatus !== listing.drop_status) {
        await client.query(
          `
            UPDATE marketplace_listings
            SET drop_status = $1, updated_at = NOW()
            WHERE id = $2
          `,
          [newStatus, listingId]
        );
        logger.info(`Updated drop status for listing ${listingId}: ${listing.drop_status} -> ${newStatus}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error(`Error updating drop status for listing ${listingId}:`, error);
      throw new InternalServerError('Failed to update drop status');
    }
  }

  /**
   * Update all drop statuses (called by scheduler)
   */
  static async updateAllDropStatuses(): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const client = await pool.connect();
    let updatedCount = 0;

    try {
      await client.query('BEGIN');

      // Get all active drops
      const result = await client.query<{ id: string }>(
        `
          SELECT id
          FROM marketplace_listings
          WHERE is_drop = true 
            AND status = 'active'
            AND deleted_at IS NULL
        `
      );

      for (const row of result.rows) {
        const updated = await this.updateDropStatus(client, row.id);
        if (updated) {
          updatedCount++;
        }
      }

      await client.query('COMMIT');
      logger.info(`Updated ${updatedCount} drop statuses`);
      return updatedCount;
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error updating drop statuses:', error);
      throw new InternalServerError('Failed to update drop statuses');
    } finally {
      client.release();
    }
  }
}

