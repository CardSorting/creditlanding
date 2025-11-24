/**
 * Analytics Job
 * Job processor for asynchronous analytics and reporting generation
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { ServiceNames } from './services/ServiceLocator';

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

export class AnalyticsJobProcessor extends BaseJobProcessor<AnalyticsJobData> {
  protected getJobName(): string {
    return 'analytics';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      analyticsType: job.data.analyticsType,
      hasFilters: Object.keys(job.data.filters || {}).length > 0,
      storeResult: job.data.storeResult,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<AnalyticsJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      analyticsType: context.job.data.analyticsType,
      success: result?.success,
      cached: result?.cached,
    };
  }

  protected async executeJob(context: JobExecutionContext<AnalyticsJobData>): Promise<void> {
    const { job } = context;
    const { analyticsType, filters = {}, storeResult = false, cacheKey } = job.data;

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

    // Store result in context for logging
    (context as any).result = result;
  }

  /**
   * Generate order analytics
   */
  private async generateOrderAnalytics(
    filters: any,
    storeResult: boolean,
    cacheKey?: string
  ): Promise<AnalyticsJobResult> {
    const OrderAnalyticsService = this.getService<{ getAnalytics: (filters?: any) => Promise<any> }>(ServiceNames.ORDER_ANALYTICS_SERVICE);
    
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
        const advancedCache = this.getService<{ set: (key: string, value: any, ttl: number) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
        await advancedCache.set(cacheKey, data, 3600); // 1 hour TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        // Cache failure is non-critical, continue without caching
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
    const DropAnalyticsService = this.getService<{ getCollectionAnalytics: (listingId: string) => Promise<any> }>(ServiceNames.DROP_ANALYTICS_SERVICE);
    
    if (!filters.listingId) {
      throw new Error('listingId is required for drop analytics');
    }

    const data = await DropAnalyticsService.getCollectionAnalytics(filters.listingId);

    if (storeResult && cacheKey && data) {
      try {
        const advancedCache = this.getService<{ set: (key: string, value: any, ttl: number) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
        await advancedCache.set(cacheKey, data, 1800); // 30 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        // Cache failure is non-critical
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
    const AvatarMarketAnalytics = this.getService<{ getMarketStats: () => Promise<any> }>(ServiceNames.AVATAR_MARKET_ANALYTICS);
    
    const data = await AvatarMarketAnalytics.getMarketStats();

    if (storeResult && cacheKey) {
      try {
        const advancedCache = this.getService<{ set: (key: string, value: any, ttl: number) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
        await advancedCache.set(cacheKey, data, 900); // 15 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        // Cache failure is non-critical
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
    const pool = this.getService<any>(ServiceNames.DATABASE_POOL);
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
        const advancedCache = this.getService<{ set: (key: string, value: any, ttl: number) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
        await advancedCache.set(cacheKey, data, 1800); // 30 minutes TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        // Cache failure is non-critical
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
        const advancedCache = this.getService<{ set: (key: string, value: any, ttl: number) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
        await advancedCache.set(cacheKey, data, 3600); // 1 hour TTL
        return { success: true, data, cached: true };
      } catch (cacheError) {
        // Cache failure is non-critical
      }
    }

    return { success: true, data, cached: false };
  }
}

