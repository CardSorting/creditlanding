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
import { DropStatus, DropConfig, DropInfo, DropTrait } from '../types';
import { validateDropConfig as validateConfig } from '../validators/dropValidators';
import { withTransaction, getDatabasePool, parseTraits } from '../utils/database';
import { DROP_STATUS, QUERY_FRAGMENTS } from '../constants';

// Re-export types for backward compatibility
export type { DropStatus, DropConfig, DropInfo };

/**
 * Service for managing scarce sales drops
 * SEPARATED FROM MARKETPLACE DOMAIN
 */
export class DropService {
  /**
   * Validate drop configuration
   * Delegates to centralized validator
   */
  static validateDropConfig(config: DropConfig): void {
    validateConfig(config);
  }

  /**
   * Calculate drop status based on current time and stock
   * Uses centralized status constants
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
      return DROP_STATUS.ENDED;
    }

    if (dropEndTime && now > dropEndTime) {
      return DROP_STATUS.ENDED;
    }

    // Check if live (started and not ended)
    if (now >= dropStartTime) {
      return DROP_STATUS.LIVE;
    }

    // Otherwise upcoming
    return DROP_STATUS.UPCOMING;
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

    const isLive = calculatedStatus === DROP_STATUS.LIVE;
    const canPurchase = isLive && (stockAvailable === null || stockAvailable > 0);

    // Parse traits from JSONB if present
    const traits = listing.drop_traits ? parseTraits(listing.drop_traits) : null;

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
    return withTransaction(async (client) => {
      let updatedCount = 0;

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

      logger.info(`Updated ${updatedCount} drop statuses`);
      return updatedCount;
    });
  }
}

