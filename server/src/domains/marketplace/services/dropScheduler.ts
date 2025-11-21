/**
 * Drop Scheduler
 * Handles automatic status updates for scheduled drops
 * 
 * This service should be called periodically (e.g., every minute via cron job)
 * to update drop statuses from 'upcoming' -> 'live' -> 'ended'
 */

import { DropService } from './dropService';
import logger from '../../../shared/utils/logger';

/**
 * Scheduled task to update drop statuses
 * Call this periodically (recommended: every 1-5 minutes)
 */
export async function updateDropStatusesTask(): Promise<void> {
  try {
    const updatedCount = await DropService.updateAllDropStatuses();
    if (updatedCount > 0) {
      logger.info(`Drop scheduler: Updated ${updatedCount} drop statuses`);
    }
  } catch (error: any) {
    logger.error('Drop scheduler: Failed to update drop statuses', {
      error: error?.message,
      stack: error?.stack,
    });
  }
}

/**
 * Setup interval-based drop status updates
 * Call this during server startup
 * 
 * @param intervalMs - Update interval in milliseconds (default: 60000 = 1 minute)
 */
export function startDropScheduler(intervalMs: number = 60000): NodeJS.Timeout {
  logger.info(`Starting drop scheduler with ${intervalMs}ms interval`);
  
  // Run immediately on startup
  updateDropStatusesTask();
  
  // Then run periodically
  return setInterval(() => {
    updateDropStatusesTask();
  }, intervalMs);
}

/**
 * Stop the drop scheduler
 */
export function stopDropScheduler(intervalId: NodeJS.Timeout): void {
  clearInterval(intervalId);
  logger.info('Drop scheduler stopped');
}

