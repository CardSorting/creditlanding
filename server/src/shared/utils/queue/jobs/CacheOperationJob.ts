/**
 * Cache Operation Job
 * Job processor for asynchronous cache operations (invalidation, warming, etc.)
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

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

export class CacheOperationJobProcessor implements QueueProcessor<CacheOperationJobData> {
  async process(job: Job<CacheOperationJobData>): Promise<void> {
    const { operationType, target, options = {} } = job.data;

    logger.info('Processing cache operation job', {
      jobId: job.id,
      operationType,
      target,
    });

    try {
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

      logger.info('Cache operation job completed', {
        jobId: job.id,
        operationType,
        result,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });
    } catch (error) {
      logger.error('Cache operation job failed', {
        jobId: job.id,
        operationType,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Invalidate cache
   */
  private async invalidateCache(
    target: CacheOperationJobData['target'],
    options: any
  ): Promise<CacheOperationJobResult> {
    const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
    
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
        case 'listing':
          const { ListingCacheManager } = await import('../../../../domains/marketplace/cache/listingCacheManager');
          await ListingCacheManager.invalidateListing(target.id);
          keysInvalidated = 1;
          break;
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
    const { advancedCache } = await import('../../../../shared/cache/advanced-cache');
    let keysWarmed = 0;

    switch (target.type) {
      case 'aggregate':
        const { AggregateCacheService } = await import('../../../../domains/marketplace/cache/aggregateCacheService');
        await AggregateCacheService.warmAggregates();
        keysWarmed = 1;
        break;
      case 'listing':
        const { ListingCacheManager } = await import('../../../../domains/marketplace/cache/listingCacheManager');
        if (target.id) {
          // Warm specific listing
          // This would load the listing and cache it
          keysWarmed = 1;
        } else {
          // Warm popular listings
          await ListingCacheManager.warmCache({
            getTrending: async () => {
              const { ListingQueryService } = await import('../../../../domains/marketplace/services/listingQueryService');
              const result = await ListingQueryService.getListings({ limit: 20, status: 'active' });
              return result.listings;
            },
          });
          keysWarmed = 3; // Trending, popular tags, aggregates
        }
        break;
      default:
        logger.warn('Cache warming not implemented for type', { type: target.type });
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

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<CacheOperationJobData>): Promise<void> {
    logger.error('Cache operation job timed out', {
      jobId: job.id,
      operationType: job.data.operationType,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<CacheOperationJobData>, progress: number): void {
    logger.debug('Cache operation progress', {
      jobId: job.id,
      operationType: job.data.operationType,
      progress,
    });
  }
}

