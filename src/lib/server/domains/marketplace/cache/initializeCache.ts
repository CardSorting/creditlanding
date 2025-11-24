/**
 * Cache Initialization Module
 * 
 * Call this during server startup to initialize the advanced caching system
 */

import { ListingCacheWarmingStrategies } from './cacheWarmingStrategies';
import { CacheMetricsService } from './cacheMetrics';
import { AggregateCacheService } from './aggregateCacheService';
import logger from '../../../shared/utils/logger';

/**
 * Cache initialization options
 */
export interface CacheInitOptions {
  enableWarming?: boolean;          // Enable initial cache warming (default: true)
  enablePeriodicWarming?: boolean;  // Enable periodic cache warming (default: true)
  warmingIntervalMinutes?: number;  // Cache warming interval (default: 15)
  enableAggregates?: boolean;       // Enable aggregate caching (default: true)
  aggregateIntervalMinutes?: number; // Aggregate refresh interval (default: 30)
  enableMetrics?: boolean;          // Enable metrics collection (default: true)
  metricsIntervalMinutes?: number;  // Metrics collection interval (default: 5)
}

/**
 * Cache initialization result
 */
export interface CacheInitResult {
  success: boolean;
  timers: {
    warming?: NodeJS.Timeout;
    aggregates?: NodeJS.Timeout;
    metrics?: NodeJS.Timeout;
  };
  errors: string[];
}

/**
 * Initialize the advanced caching system
 * 
 * @param options Configuration options
 * @returns Initialization result with timer handles
 */
export async function initializeCache(
  options: CacheInitOptions = {}
): Promise<CacheInitResult> {
  const {
    enableWarming = true,
    enablePeriodicWarming = true,
    warmingIntervalMinutes = 15,
    enableAggregates = true,
    aggregateIntervalMinutes = 30,
    enableMetrics = true,
    metricsIntervalMinutes = 5,
  } = options;

  logger.info('🔥 Initializing advanced marketplace cache', { options });

  const timers: CacheInitResult['timers'] = {};
  const errors: string[] = [];

  try {
    // 1. Start metrics collection
    if (enableMetrics) {
      logger.info('Starting cache metrics collection');
      timers.metrics = CacheMetricsService.startMetricsCollection(metricsIntervalMinutes);
      logger.info(`✅ Metrics collection started (every ${metricsIntervalMinutes} minutes)`);
    }

    // 2. Initial cache warming
    if (enableWarming) {
      logger.info('Performing initial cache warming');
      try {
        await ListingCacheWarmingStrategies.warmAll();
        logger.info('✅ Initial cache warming completed');
      } catch (error: any) {
        const errorMsg = `Initial cache warming failed: ${error.message}`;
        logger.error(errorMsg, { error });
        errors.push(errorMsg);
      }
    }

    // 3. Schedule periodic cache warming
    if (enablePeriodicWarming) {
      logger.info('Scheduling periodic cache warming');
      timers.warming = ListingCacheWarmingStrategies.schedulePeriodicWarming(
        warmingIntervalMinutes
      );
      logger.info(`✅ Periodic cache warming scheduled (every ${warmingIntervalMinutes} minutes)`);
    }

    // 4. Schedule aggregate refresh
    if (enableAggregates) {
      logger.info('Scheduling aggregate cache refresh');
      timers.aggregates = AggregateCacheService.schedulePeriodicRefresh(
        aggregateIntervalMinutes
      );
      logger.info(`✅ Aggregate refresh scheduled (every ${aggregateIntervalMinutes} minutes)`);
    }

    // 5. Log initial cache status
    const metrics = CacheMetricsService.getCurrentMetrics();
    logger.info('Cache initialization complete', {
      entries: metrics.totalEntries,
      memoryUsageMB: metrics.memoryUsageMB,
      hitRate: metrics.hitRate,
    });

    return {
      success: errors.length === 0,
      timers,
      errors,
    };
  } catch (error: any) {
    const errorMsg = `Cache initialization failed: ${error.message}`;
    logger.error(errorMsg, { error });
    errors.push(errorMsg);

    return {
      success: false,
      timers,
      errors,
    };
  }
}

/**
 * Shutdown cache timers gracefully
 * 
 * @param timers Timers returned from initializeCache
 */
export function shutdownCache(timers: CacheInitResult['timers']): void {
  logger.info('Shutting down cache timers');

  if (timers.warming) {
    clearInterval(timers.warming);
    logger.info('Cache warming timer stopped');
  }

  if (timers.aggregates) {
    clearInterval(timers.aggregates);
    logger.info('Aggregate refresh timer stopped');
  }

  if (timers.metrics) {
    clearInterval(timers.metrics);
    logger.info('Metrics collection timer stopped');
  }

  logger.info('✅ Cache shutdown complete');
}

/**
 * Get cache health status
 * Useful for health check endpoints
 */
export function getCacheHealth() {
  return CacheMetricsService.getHealthReport();
}

/**
 * Get cache statistics
 * Useful for monitoring endpoints
 */
export function getCacheStats() {
  return {
    current: CacheMetricsService.getCurrentMetrics(),
    lastHour: CacheMetricsService.getAggregatedMetrics(60),
  };
}

/**
 * Force refresh all caches
 * Useful for manual cache refresh via admin endpoints
 */
export async function forceRefreshCache(): Promise<void> {
  logger.info('Force refreshing all caches');

  await Promise.all([
    ListingCacheWarmingStrategies.warmAll(),
    AggregateCacheService.refreshAllAggregates(),
  ]);

  logger.info('✅ Force refresh complete');
}

