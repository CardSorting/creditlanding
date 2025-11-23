/**
 * Analytics Job
 * Job processor for asynchronous analytics and reporting generation
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export type AnalyticsType = 
  | 'order_analytics'
  | 'drop_analytics'
  | 'market_analytics'
  | 'credit_analytics'
  | 'user_analytics';

export interface AnalyticsJobData {
  analyticsType: AnalyticsType;
  filters?: {
    startDate?: string;
    endDate?: string;
    userId?: string;
    listingId?: string;
    [key: string]: any;
  };
  storeResult?: boolean; // Whether to store the result in cache/database
  cacheKey?: string; // Optional cache key for storing results
}

export interface AnalyticsJobResult {
  success: boolean;
  data?: any;
  cached?: boolean;
}

export class AnalyticsJobProcessor implements QueueProcessor<AnalyticsJobData> {
  async process(job: Job<AnalyticsJobData>): Promise<void> {
    const { analyticsType, filters = {}, storeResult = false, cacheKey } = job.data;

    logger.info('Processing analytics job', {
      jobId: job.id,
      analyticsType,
      hasFilters: Object.keys(filters).length > 0,
      storeResult,
    });

    try {
      let result: AnalyticsJobResult = { success: false };

      switch (analyticsType) {
        case 'order_analytics':
          result = await this.generateOrderAnalytics(filters, storeResult, cacheKey);
          break;
        case 'drop_analytics':
          result = await this.generateDropAnalytics(filters, storeResult, cacheKey);
          break;
        case 'market_analytics':
          result = await this.generateMarketAnalytics(filters, storeResult, cacheKey);
          break;
        case 'credit_analytics':
          result = await this.generateCreditAnalytics(filters, storeResult, cacheKey);
          break;
        case 'user_analytics':
          result = await this.generateUserAnalytics(filters, storeResult, cacheKey);
          break;
        default:
          throw new Error(`Unknown analytics type: ${analyticsType}`);
      }

      logger.info('Analytics job completed', {
        jobId: job.id,
        analyticsType,
        success: result.success,
        cached: result.cached,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });
    } catch (error) {
      logger.error('Analytics job failed', {
        jobId: job.id,
        analyticsType,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Generate order analytics
   */
  private async generateOrderAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    const { OrderAnalyticsService } = await import('../../../../domains/orders/services/orderAnalyticsService');
    
    const analyticsFilters = {
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      userId: filters.userId,
      status: filters.status,
    };

    const data = await OrderAnalyticsService.getAnalytics(analyticsFilters);

    // Store in cache if requested
    if (storeResult && cacheKey) {
      try {
        const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
        await advancedCache.set(cacheKey, data, 3600); // 1 hour TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        logger.warn('Failed to cache analytics result', {
          cacheKey,
          error: cacheError instanceof Error ? cacheError.message : String(cacheError),
        });
      }
    }

    return { success: true, data, cached: false };
  }

  /**
   * Generate drop analytics
   */
  private async generateDropAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    const { DropAnalyticsService } = await import('../../../../domains/drops/services/dropAnalyticsService');
    
    if (!filters.listingId) {
      throw new Error('listingId is required for drop analytics');
    }

    const data = await DropAnalyticsService.getCollectionAnalytics(filters.listingId);

    if (storeResult && cacheKey && data) {
      try {
        const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
        await advancedCache.set(cacheKey, data, 1800); // 30 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        logger.warn('Failed to cache drop analytics result', {
          cacheKey,
          error: cacheError instanceof Error ? cacheError.message : String(cacheError),
        });
      }
    }

    return { success: true, data, cached: false };
  }

  /**
   * Generate market analytics
   */
  private async generateMarketAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    const { AvatarMarketAnalytics } = await import('../../../../domains/gemini/services/avatarMarketAnalytics');
    
    const data = await AvatarMarketAnalytics.getMarketStats();

    if (storeResult && cacheKey) {
      try {
        const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
        await advancedCache.set(cacheKey, data, 900); // 15 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        logger.warn('Failed to cache market analytics result', {
          cacheKey,
          error: cacheError instanceof Error ? cacheError.message : String(cacheError),
        });
      }
    }

    return { success: true, data, cached: false };
  }

  /**
   * Generate credit analytics
   */
  private async generateCreditAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    const pool = (await import('../../../../infrastructure/database/neonDatabase')).neonDatabase.getPool();
    if (!pool) {
      throw new Error('Database pool not available');
    }

    // Generate credit transaction analytics
    const result = await pool.query(`
      SELECT 
        type,
        COUNT(*) as transaction_count,
        SUM(amount) as total_amount,
        AVG(amount) as avg_amount
      FROM credit_transactions
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY type
      ORDER BY total_amount DESC
    `);

    const data = {
      transactions: result.rows,
      generatedAt: new Date().toISOString(),
    };

    if (storeResult && cacheKey) {
      try {
        const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
        await advancedCache.set(cacheKey, data, 1800); // 30 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        logger.warn('Failed to cache credit analytics result', {
          cacheKey,
          error: cacheError instanceof Error ? cacheError.message : String(cacheError),
        });
      }
    }

    return { success: true, data, cached: false };
  }

  /**
   * Generate user analytics
   */
  private async generateUserAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    // Placeholder for user analytics
    const data = {
      totalUsers: 0,
      activeUsers: 0,
      newUsers: 0,
      generatedAt: new Date().toISOString(),
    };

    if (storeResult && cacheKey) {
      try {
        const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
        await advancedCache.set(cacheKey, data, 3600); // 1 hour TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        logger.warn('Failed to cache user analytics result', {
          cacheKey,
          error: cacheError instanceof Error ? cacheError.message : String(cacheError),
        });
      }
    }

    return { success: true, data, cached: false };
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<AnalyticsJobData>): Promise<void> {
    logger.error('Analytics job timed out', {
      jobId: job.id,
      analyticsType: job.data.analyticsType,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<AnalyticsJobData>, progress: number): void {
    logger.debug('Analytics progress', {
      jobId: job.id,
      analyticsType: job.data.analyticsType,
      progress,
    });
  }
}

