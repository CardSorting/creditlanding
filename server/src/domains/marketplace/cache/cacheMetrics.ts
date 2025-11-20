import { advancedCache } from '../../../shared/cache/advanced-memory-cache';
import { ListingCacheManager } from './listingCacheManager';
import logger from '../../../shared/utils/logger';

/**
 * Cache performance metrics
 */
export interface CachePerformanceMetrics {
  timestamp: Date;
  hitRate: number;
  avgAccessTimeMs: number;
  memoryUsageMB: number;
  memoryPressure: number;
  totalEntries: number;
  hotEntries: number;
  warmEntries: number;
  evictions: number;
  compressions: number;
  recommendations: string[];
}

/**
 * Cache health status
 */
export enum CacheHealthStatus {
  HEALTHY = 'healthy',
  WARNING = 'warning',
  CRITICAL = 'critical',
}

/**
 * Cache health report
 */
export interface CacheHealthReport {
  status: CacheHealthStatus;
  timestamp: Date;
  metrics: CachePerformanceMetrics;
  issues: Array<{
    severity: 'info' | 'warning' | 'critical';
    message: string;
    recommendation: string;
  }>;
}

/**
 * Cache metrics and monitoring service
 * Provides observability and health checks for the caching layer
 */
export class CacheMetricsService {
  private static metricsHistory: CachePerformanceMetrics[] = [];
  private static readonly MAX_HISTORY = 1000; // Keep last 1000 metrics snapshots

  /**
   * Get current cache performance metrics
   */
  static getCurrentMetrics(): CachePerformanceMetrics {
    const stats = advancedCache.getStats();
    
    const recommendations = this.generateRecommendations(stats);
    
    return {
      timestamp: new Date(),
      hitRate: stats.hitRate,
      avgAccessTimeMs: stats.avgAccessTime,
      memoryUsageMB: Math.round((stats.size / (1024 * 1024)) * 100) / 100,
      memoryPressure: stats.memoryPressure,
      totalEntries: stats.entries,
      hotEntries: stats.hotEntries,
      warmEntries: stats.warmEntries,
      evictions: stats.evictions,
      compressions: stats.compressions,
      recommendations,
    };
  }

  /**
   * Record metrics snapshot
   */
  static recordMetrics(): void {
    const metrics = this.getCurrentMetrics();
    this.metricsHistory.push(metrics);
    
    // Keep only last MAX_HISTORY entries
    if (this.metricsHistory.length > this.MAX_HISTORY) {
      this.metricsHistory.shift();
    }
    
    // Log if there are critical issues
    if (metrics.memoryPressure > 90) {
      logger.warn('Cache memory pressure high', {
        memoryPressure: metrics.memoryPressure,
        memoryUsageMB: metrics.memoryUsageMB,
      });
    }
    
    if (metrics.hitRate < 50 && metrics.totalEntries > 100) {
      logger.warn('Cache hit rate low', {
        hitRate: metrics.hitRate,
        totalEntries: metrics.totalEntries,
      });
    }
  }

  /**
   * Get metrics history
   */
  static getMetricsHistory(limit?: number): CachePerformanceMetrics[] {
    if (limit) {
      return this.metricsHistory.slice(-limit);
    }
    return [...this.metricsHistory];
  }

  /**
   * Get cache health report
   */
  static getHealthReport(): CacheHealthReport {
    const metrics = this.getCurrentMetrics();
    const issues: CacheHealthReport['issues'] = [];
    let status = CacheHealthStatus.HEALTHY;

    // Check memory pressure
    if (metrics.memoryPressure > 90) {
      status = CacheHealthStatus.CRITICAL;
      issues.push({
        severity: 'critical',
        message: `Memory pressure is critically high (${metrics.memoryPressure}%)`,
        recommendation: 'Increase cache size or reduce TTL to allow more evictions',
      });
    } else if (metrics.memoryPressure > 75) {
      if (status === CacheHealthStatus.HEALTHY) {
        status = CacheHealthStatus.WARNING;
      }
      issues.push({
        severity: 'warning',
        message: `Memory pressure is elevated (${metrics.memoryPressure}%)`,
        recommendation: 'Monitor cache size and consider increasing capacity',
      });
    }

    // Check hit rate
    if (metrics.hitRate < 30 && metrics.totalEntries > 100) {
      if (status !== CacheHealthStatus.CRITICAL) {
        status = CacheHealthStatus.WARNING;
      }
      issues.push({
        severity: 'warning',
        message: `Cache hit rate is low (${metrics.hitRate}%)`,
        recommendation: 'Review cache warming strategies and increase TTL for frequently accessed items',
      });
    } else if (metrics.hitRate < 50 && metrics.totalEntries > 100) {
      issues.push({
        severity: 'info',
        message: `Cache hit rate could be improved (${metrics.hitRate}%)`,
        recommendation: 'Consider implementing cache warming for popular queries',
      });
    }

    // Check eviction rate
    if (metrics.evictions > metrics.totalEntries * 0.5) {
      if (status !== CacheHealthStatus.CRITICAL) {
        status = CacheHealthStatus.WARNING;
      }
      issues.push({
        severity: 'warning',
        message: `High eviction rate detected (${metrics.evictions} evictions vs ${metrics.totalEntries} entries)`,
        recommendation: 'Increase cache size or reduce TTL to balance memory usage',
      });
    }

    // Check hot/warm cache balance
    const hotRatio = metrics.totalEntries > 0 
      ? (metrics.hotEntries / metrics.totalEntries) * 100 
      : 0;
    
    if (hotRatio < 10 && metrics.totalEntries > 100) {
      issues.push({
        severity: 'info',
        message: `Hot cache ratio is low (${Math.round(hotRatio)}%)`,
        recommendation: 'Verify that frequently accessed items are being promoted to hot cache',
      });
    }

    // Check access time
    if (metrics.avgAccessTimeMs > 10) {
      issues.push({
        severity: 'warning',
        message: `Average cache access time is high (${metrics.avgAccessTimeMs}ms)`,
        recommendation: 'Review cache implementation and consider optimizing data structures',
      });
    }

    return {
      status,
      timestamp: new Date(),
      metrics,
      issues,
    };
  }

  /**
   * Generate recommendations based on cache statistics
   */
  private static generateRecommendations(stats: any): string[] {
    const recommendations: string[] = [];

    // Memory pressure recommendations
    if (stats.memoryPressure > 90) {
      recommendations.push('Critical: Increase cache size immediately to prevent performance degradation');
    } else if (stats.memoryPressure > 75) {
      recommendations.push('Warning: Consider increasing cache size or reducing TTL');
    }

    // Hit rate recommendations
    if (stats.hitRate < 50 && stats.entries > 100) {
      recommendations.push('Low hit rate: Implement cache warming for popular queries');
      recommendations.push('Consider increasing TTL for frequently accessed data');
    }

    // Eviction recommendations
    if (stats.evictions > stats.entries * 0.5) {
      recommendations.push('High eviction rate: Increase cache size or optimize entry sizes');
    }

    // Compression recommendations
    const compressionRatio = stats.entries > 0 ? (stats.compressions / stats.entries) * 100 : 0;
    if (compressionRatio < 20 && stats.size > 100 * 1024 * 1024) {
      recommendations.push('Consider lowering compression threshold to save memory');
    }

    // Hot cache recommendations
    const hotRatio = stats.entries > 0 ? (stats.hotEntries / stats.entries) * 100 : 0;
    if (hotRatio > 50) {
      recommendations.push('High hot cache ratio: Consider increasing hot cache size');
    } else if (hotRatio < 10 && stats.entries > 100) {
      recommendations.push('Low hot cache ratio: Verify promotion logic is working correctly');
    }

    return recommendations;
  }

  /**
   * Start metrics collection (periodic recording)
   */
  static startMetricsCollection(intervalMinutes: number = 5): NodeJS.Timeout {
    logger.info('Starting cache metrics collection', { intervalMinutes });
    
    // Record initial metrics
    this.recordMetrics();
    
    // Schedule periodic recording
    return setInterval(() => {
      this.recordMetrics();
    }, intervalMinutes * 60 * 1000);
  }

  /**
   * Get aggregated metrics over time period
   */
  static getAggregatedMetrics(
    periodMinutes: number = 60
  ): {
    avgHitRate: number;
    avgMemoryUsageMB: number;
    avgAccessTimeMs: number;
    maxMemoryPressure: number;
    totalEvictions: number;
    dataPoints: number;
  } {
    const cutoffTime = Date.now() - periodMinutes * 60 * 1000;
    const relevantMetrics = this.metricsHistory.filter(
      m => m.timestamp.getTime() >= cutoffTime
    );

    if (relevantMetrics.length === 0) {
      return {
        avgHitRate: 0,
        avgMemoryUsageMB: 0,
        avgAccessTimeMs: 0,
        maxMemoryPressure: 0,
        totalEvictions: 0,
        dataPoints: 0,
      };
    }

    const sum = relevantMetrics.reduce(
      (acc, m) => ({
        hitRate: acc.hitRate + m.hitRate,
        memoryUsage: acc.memoryUsage + m.memoryUsageMB,
        accessTime: acc.accessTime + m.avgAccessTimeMs,
        maxPressure: Math.max(acc.maxPressure, m.memoryPressure),
        evictions: acc.evictions + m.evictions,
      }),
      { hitRate: 0, memoryUsage: 0, accessTime: 0, maxPressure: 0, evictions: 0 }
    );

    return {
      avgHitRate: Math.round((sum.hitRate / relevantMetrics.length) * 100) / 100,
      avgMemoryUsageMB: Math.round((sum.memoryUsage / relevantMetrics.length) * 100) / 100,
      avgAccessTimeMs: Math.round((sum.accessTime / relevantMetrics.length) * 100) / 100,
      maxMemoryPressure: Math.round(sum.maxPressure * 100) / 100,
      totalEvictions: sum.evictions,
      dataPoints: relevantMetrics.length,
    };
  }

  /**
   * Export metrics for external monitoring systems
   */
  static exportMetricsForPrometheus(): string {
    const metrics = this.getCurrentMetrics();
    const stats = advancedCache.getStats();
    
    // Prometheus exposition format
    return `
# HELP cache_hit_rate Cache hit rate percentage
# TYPE cache_hit_rate gauge
cache_hit_rate ${metrics.hitRate}

# HELP cache_memory_usage_bytes Cache memory usage in bytes
# TYPE cache_memory_usage_bytes gauge
cache_memory_usage_bytes ${stats.size}

# HELP cache_memory_pressure Cache memory pressure percentage
# TYPE cache_memory_pressure gauge
cache_memory_pressure ${metrics.memoryPressure}

# HELP cache_entries_total Total number of cache entries
# TYPE cache_entries_total gauge
cache_entries_total ${metrics.totalEntries}

# HELP cache_hot_entries Number of entries in hot cache
# TYPE cache_hot_entries gauge
cache_hot_entries ${metrics.hotEntries}

# HELP cache_warm_entries Number of entries in warm cache
# TYPE cache_warm_entries gauge
cache_warm_entries ${metrics.warmEntries}

# HELP cache_evictions_total Total number of cache evictions
# TYPE cache_evictions_total counter
cache_evictions_total ${metrics.evictions}

# HELP cache_compressions_total Total number of cache compressions
# TYPE cache_compressions_total counter
cache_compressions_total ${metrics.compressions}

# HELP cache_avg_access_time_ms Average cache access time in milliseconds
# TYPE cache_avg_access_time_ms gauge
cache_avg_access_time_ms ${metrics.avgAccessTimeMs}

# HELP cache_hits_total Total number of cache hits
# TYPE cache_hits_total counter
cache_hits_total ${stats.hits}

# HELP cache_misses_total Total number of cache misses
# TYPE cache_misses_total counter
cache_misses_total ${stats.misses}

# HELP cache_hot_hits_total Total number of hot cache hits
# TYPE cache_hot_hits_total counter
cache_hot_hits_total ${stats.hotHits}

# HELP cache_warm_hits_total Total number of warm cache hits
# TYPE cache_warm_hits_total counter
cache_warm_hits_total ${stats.warmHits}
`.trim();
  }

  /**
   * Reset all metrics
   */
  static resetMetrics(): void {
    this.metricsHistory = [];
    advancedCache.resetStats();
    logger.info('Cache metrics reset');
  }
}

