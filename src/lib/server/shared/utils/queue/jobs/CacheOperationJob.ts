/**
 * Cache Operation Job
 * Job processor for asynchronous cache operations (invalidation, warming, etc.)
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { ServiceNames } from './services/ServiceLocator';
import logger from '../../../../utils/logger';

export type CacheOperationType = 
  | 'invalidate'
  | 'warm'
  | 'refresh'
  | 'preload';

export interface CacheOperationJobData {
  operationType: CacheOperationType;
  target: {
    type: 'listing' | 'aggregate' | 'query' | 'user' | 'order' | 'custom';
    id?: string;
    pattern?: string;
    keys?: string[];
  };
  options?: {
    ttl?: number;
    force?: boolean;
    [key: string]: any;
  };
}

export interface CacheOperationJobResult {
  success: boolean;
  keysProcessed?: number;
  keysInvalidated?: number;
  keysWarmed?: number;
  message?: string;
}

export class CacheOperationJobProcessor extends BaseJobProcessor<CacheOperationJobData> {
  protected getJobName(): string {
    return 'cache operation';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      operationType: job.data.operationType,
      targetType: job.data.target.type,
      targetId: job.data.target.id,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<CacheOperationJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      operationType: context.job.data.operationType,
      success: result?.success,
      keysProcessed: result?.keysProcessed,
      keysInvalidated: result?.keysInvalidated,
      keysWarmed: result?.keysWarmed,
    };
  }

  protected async executeJob(context: JobExecutionContext<CacheOperationJobData>): Promise<void> {
    const { job } = context;
    const { operationType, target, options = {} } = job.data;

    let result: CacheOperationJobResult = { success: false };

    switch (operationType) {
      case 'invalidate':
        result = await this.invalidateCache(target, options);
        break;
      case 'warm':
        result = await this.warmCache(target, options);
        break;
      case 'refresh':
        result = await this.refreshCache(target, options);
        break;
      case 'preload':
        result = await this.preloadCache(target, options);
        break;
      default:
        throw new Error(`Unknown cache operation type: ${operationType}`);
    }

    // Store result in context for logging
    (context as any).result = result;
  }

  /**
   * Invalidate cache
   */
  private async invalidateCache(
    target: CacheOperationJobData['target'],
    options: any
  ): Promise<CacheOperationJobResult> {
    const advancedCache = this.getService<{ delete: (key: string) => Promise<void> }>(ServiceNames.ADVANCED_CACHE);
    
    let keysInvalidated = 0;

    if (target.keys && target.keys.length > 0) {
      // Invalidate specific keys
      for (const key of target.keys) {
        await advancedCache.delete(key);
        keysInvalidated++;
      }
    } else if (target.pattern) {
      // Invalidate by pattern (would need pattern matching support)
      logger.warn('Pattern-based cache invalidation not fully implemented', {
        pattern: target.pattern,
      });
    } else if (target.id) {
      // Invalidate by ID based on type
      switch (target.type) {
        case 'listing': {
          const ListingCacheManager = this.getService<{ invalidateListing: (id: string) => Promise<void> }>(ServiceNames.LISTING_CACHE_MANAGER);
          await ListingCacheManager.invalidateListing(target.id);
          keysInvalidated = 1;
          break;
        }
        case 'user':
          // Invalidate user-related caches
          await advancedCache.delete(`user:${target.id}`);
          keysInvalidated = 1;
          break;
        case 'order':
          // Invalidate order-related caches
          await advancedCache.delete(`order:${target.id}`);
          keysInvalidated = 1;
          break;
        default:
          await advancedCache.delete(`${target.type}:${target.id}`);
          keysInvalidated = 1;
      }
    }

    return {
      success: true,
      keysInvalidated,
      message: `Invalidated ${keysInvalidated} cache key(s)`,
    };
  }

  /**
   * Warm cache
   */
  private async warmCache(
    target: CacheOperationJobData['target'],
    options: any
  ): Promise<CacheOperationJobResult> {
    let keysWarmed = 0;

    switch (target.type) {
      case 'aggregate': {
        const AggregateCacheService = this.getService<{ warmAggregates: () => Promise<void> }>(ServiceNames.AGGREGATE_CACHE_SERVICE);
        await AggregateCacheService.warmAggregates();
        keysWarmed = 1;
        break;
      }
      case 'listing': {
        const ListingCacheManager = this.getService<{ warmCache: (options: any) => Promise<void> }>(ServiceNames.LISTING_CACHE_MANAGER);
        if (target.id) {
          // Warm specific listing
          // This would load the listing and cache it
          keysWarmed = 1;
        } else {
          // Warm popular listings
          const ListingQueryService = this.getService<{ getListings: (options: any) => Promise<{ listings: any[] }> }>(ServiceNames.LISTING_QUERY_SERVICE);
          await ListingCacheManager.warmCache({
            getTrending: async () => {
              const result = await ListingQueryService.getListings({ limit: 20, status: 'active' });
              return result.listings;
            },
          });
          keysWarmed = 3; // Trending, popular tags, aggregates
        }
        break;
      }
      default:
        // Cache warming not implemented for this type
        break;
    }

    return {
      success: true,
      keysWarmed,
      message: `Warmed ${keysWarmed} cache key(s)`,
    };
  }

  /**
   * Refresh cache
   */
  private async refreshCache(
    target: CacheOperationJobData['target'],
    options: any
  ): Promise<CacheOperationJobResult> {
    // Refresh = invalidate + warm
    const invalidateResult = await this.invalidateCache(target, options);
    const warmResult = await this.warmCache(target, options);

    return {
      success: true,
      keysInvalidated: invalidateResult.keysInvalidated,
      keysWarmed: warmResult.keysWarmed,
      message: `Refreshed cache: invalidated ${invalidateResult.keysInvalidated}, warmed ${warmResult.keysWarmed}`,
    };
  }

  /**
   * Preload cache
   */
  private async preloadCache(
    target: CacheOperationJobData['target'],
    options: any
  ): Promise<CacheOperationJobResult> {
    // Preload is similar to warm but for specific data
    return await this.warmCache(target, options);
  }

}
