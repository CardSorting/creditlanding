/**
 * Drop Scheduler Service
 * Automatically updates drop statuses from upcoming -> live -> ended
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 */

import logger from '../../../shared/utils/logger';
import { DropService } from './dropService';

/**
 * Service for scheduling drop status updates
 * Runs automatically to transition drops through their lifecycle
 */
export class DropScheduler {
  private static intervalId: NodeJS.Timeout | null = null;
  private static readonly UPDATE_INTERVAL_MS = 60 * 1000; // 1 minute

  /**
   * Start the drop scheduler
   */
  static start(): void {
    if (this.intervalId !== null) {
      logger.warn('Drop scheduler is already running');
      return;
    }

    logger.info('Starting drop scheduler...');
    
    // Run immediately on start
    this.updateDropStatuses().catch((error) => {
      logger.error('Error in initial drop status update:', error);
    });

    // Then run every minute
    this.intervalId = setInterval(() => {
      this.updateDropStatuses().catch((error) => {
        logger.error('Error in scheduled drop status update:', error);
      });
    }, this.UPDATE_INTERVAL_MS);

    logger.info(`Drop scheduler started (updates every ${this.UPDATE_INTERVAL_MS / 1000}s)`);
  }

  /**
   * Stop the drop scheduler
   */
  static stop(): void {
    if (this.intervalId === null) {
      return;
    }

    clearInterval(this.intervalId);
    this.intervalId = null;
    logger.info('Drop scheduler stopped');
  }

  /**
   * Update all drop statuses
   */
  private static async updateDropStatuses(): Promise<void> {
    try {
      const updatedCount = await DropService.updateAllDropStatuses();
      if (updatedCount > 0) {
        logger.debug(`Updated ${updatedCount} drop status(es)`);
      }
    } catch (error) {
      logger.error('Failed to update drop statuses:', error);
    }
  }
}

