/**
 * Maintenance Job
 * Job processor for asynchronous maintenance and cleanup tasks
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { executeWithErrorHandling } from './utils/JobProcessorHelpers';
import { ServiceNames } from './services/ServiceLocator';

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

export class MaintenanceJobProcessor extends BaseJobProcessor<MaintenanceJobData> {
  protected getJobName(): string {
    return 'maintenance';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      taskType: job.data.taskType,
      options: job.data.options,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<MaintenanceJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      taskType: context.job.data.taskType,
      success: result?.success,
      itemsProcessed: result?.itemsProcessed,
      itemsDeleted: result?.itemsDeleted,
      itemsUpdated: result?.itemsUpdated,
    };
  }

  protected async executeJob(context: JobExecutionContext<MaintenanceJobData>): Promise<void> {
    const { job } = context;
    const { taskType, options = {} } = job.data;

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

    // Store result in context for logging
    (context as any).result = result;
  }

  /**
   * Cleanup expired checkout sessions
   */
  private async cleanupExpiredSessions(options: any): Promise<MaintenanceJobResult> {
    const CheckoutSessionService = this.getService<{ cleanupExpiredSessions: () => Promise<number> }>(ServiceNames.CHECKOUT_SESSION_SERVICE);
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
    const pool = this.getService<any>(ServiceNames.DATABASE_POOL);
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
    const pool = this.getService<any>(ServiceNames.DATABASE_POOL);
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
    const DropService = this.getService<{ updateAllDropStatuses: () => Promise<number> }>(ServiceNames.DROP_SERVICE);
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
    // This would call an archive service method if it exists
    // For now, just return success
    return {
      success: true,
      message: 'Order archiving not yet implemented',
    };
  }
}

