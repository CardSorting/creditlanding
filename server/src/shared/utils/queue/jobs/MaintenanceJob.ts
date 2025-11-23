/**
 * Maintenance Job
 * Job processor for asynchronous maintenance and cleanup tasks
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export type MaintenanceTaskType = 
  | 'cleanup_expired_sessions'
  | 'cleanup_old_search_queries'
  | 'cleanup_soft_deleted_records'
  | 'update_drop_statuses'
  | 'archive_old_orders';

export interface MaintenanceJobData {
  taskType: MaintenanceTaskType;
  options?: {
    maxAge?: number; // In milliseconds
    batchSize?: number;
    [key: string]: any;
  };
}

export interface MaintenanceJobResult {
  success: boolean;
  itemsProcessed?: number;
  itemsDeleted?: number;
  itemsUpdated?: number;
  message?: string;
}

export class MaintenanceJobProcessor implements QueueProcessor<MaintenanceJobData> {
  async process(job: Job<MaintenanceJobData>): Promise<void> {
    const { taskType, options = {} } = job.data;

    logger.info('Processing maintenance job', {
      jobId: job.id,
      taskType,
      options,
    });

    try {
      let result: MaintenanceJobResult = { success: false };

      switch (taskType) {
        case 'cleanup_expired_sessions':
          result = await this.cleanupExpiredSessions(options);
          break;
        case 'cleanup_old_search_queries':
          result = await this.cleanupOldSearchQueries(options);
          break;
        case 'cleanup_soft_deleted_records':
          result = await this.cleanupSoftDeletedRecords(options);
          break;
        case 'update_drop_statuses':
          result = await this.updateDropStatuses(options);
          break;
        case 'archive_old_orders':
          result = await this.archiveOldOrders(options);
          break;
        default:
          throw new Error(`Unknown maintenance task type: ${taskType}`);
      }

      logger.info('Maintenance job completed', {
        jobId: job.id,
        taskType,
        result,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });
    } catch (error) {
      logger.error('Maintenance job failed', {
        jobId: job.id,
        taskType,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Cleanup expired checkout sessions
   */
  private async cleanupExpiredSessions(options: any): Promise<MaintenanceJobResult> {
    const { CheckoutSessionService } = await import('../../../../domains/orders/services/checkoutSessionService');
    const deletedCount = await CheckoutSessionService.cleanupExpiredSessions();
    
    return {
      success: true,
      itemsDeleted: deletedCount,
      message: `Cleaned up ${deletedCount} expired checkout sessions`,
    };
  }

  /**
   * Cleanup old search queries
   */
  private async cleanupOldSearchQueries(options: any): Promise<MaintenanceJobResult> {
    const pool = (await import('../../../../infrastructure/database/neonDatabase')).neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    const maxAge = options.maxAge || 90 * 24 * 60 * 60 * 1000; // 90 days default
    
    const result = await pool.query(
      `SELECT cleanup_old_search_queries() as deleted_count`
    );
    
    const deletedCount = parseInt(result.rows[0]?.deleted_count || '0', 10);
    
    return {
      success: true,
      itemsDeleted: deletedCount,
      message: `Cleaned up ${deletedCount} old search queries`,
    };
  }

  /**
   * Cleanup soft-deleted records
   */
  private async cleanupSoftDeletedRecords(options: any): Promise<MaintenanceJobResult> {
    const pool = (await import('../../../../infrastructure/database/neonDatabase')).neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    const maxAge = options.maxAge || 90 * 24 * 60 * 60 * 1000; // 90 days default
    const cutoffDate = new Date(Date.now() - maxAge);

    // Cleanup old soft-deleted marketplace listings
    const listingsResult = await pool.query(
      `DELETE FROM marketplace_listings 
       WHERE deleted_at < $1 AND deleted_at IS NOT NULL
       RETURNING id`,
      [cutoffDate]
    );

    const deletedCount = listingsResult.rows.length;

    return {
      success: true,
      itemsDeleted: deletedCount,
      message: `Cleaned up ${deletedCount} soft-deleted records`,
    };
  }

  /**
   * Update drop statuses
   */
  private async updateDropStatuses(options: any): Promise<MaintenanceJobResult> {
    const { DropService } = await import('../../../../domains/drops/services/dropService');
    const updatedCount = await DropService.updateAllDropStatuses();
    
    return {
      success: true,
      itemsUpdated: updatedCount,
      message: `Updated ${updatedCount} drop status(es)`,
    };
  }

  /**
   * Archive old orders
   */
  private async archiveOldOrders(options: any): Promise<MaintenanceJobResult> {
    const { OrderArchiveService } = await import('../../../../domains/orders/services/orderArchiveService');
    const maxAge = options.maxAge || 365 * 24 * 60 * 60 * 1000; // 1 year default
    
    // This would call an archive service method if it exists
    // For now, just return success
    return {
      success: true,
      message: 'Order archiving not yet implemented',
    };
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<MaintenanceJobData>): Promise<void> {
    logger.error('Maintenance job timed out', {
      jobId: job.id,
      taskType: job.data.taskType,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<MaintenanceJobData>, progress: number): void {
    logger.debug('Maintenance progress', {
      jobId: job.id,
      taskType: job.data.taskType,
      progress,
    });
  }
}

