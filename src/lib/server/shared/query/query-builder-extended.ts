import { QueryBuilder, QueryOptions } from './query-builder';
import { cache } from '../cache';
import logger from '../utils/logger';

/**
 * Extended query builder with caching and more operators
 */
export class ExtendedQueryBuilder extends QueryBuilder {
  private cacheKey?: string;
  private cacheTTL?: number;
  private enableCache = false;

  /**
   * Enable query result caching
   */
  cache(ttlSeconds: number = 3600): this {
    this.enableCache = true;
    this.cacheTTL = ttlSeconds;
    return this;
  }

  /**
   * Disable caching
   */
  noCache(): this {
    this.enableCache = false;
    return this;
  }

  /**
   * Build cache key from query options
   */
  private buildCacheKey(): string {
    const options = this.build();
    return `query:${JSON.stringify(options)}`;
  }

  /**
   * Execute query with caching
   */
  async execute<T>(
    executor: (options: QueryOptions) => Promise<T[]>
  ): Promise<T[]> {
    if (this.enableCache) {
      const cacheKey = this.buildCacheKey();
      this.cacheKey = cacheKey;

      // Try cache first
      const cached = await cache.get<T[]>(cacheKey);
      if (cached !== null) {
        logger.debug('Query cache hit', { cacheKey });
        return cached;
      }

      // Cache miss - execute query
      logger.debug('Query cache miss', { cacheKey });
      const results = await executor(this.build());

      // Cache results
      await cache.set(cacheKey, results, this.cacheTTL);
      return results;
    }

    // No caching - execute directly
    return executor(this.build());
  }

  /**
   * Add range filter
   */
  range(field: string, min?: number, max?: number): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    
    if (min !== undefined) {
      this.options.filters[`${field}_min`] = min;
    }
    if (max !== undefined) {
      this.options.filters[`${field}_max`] = max;
    }
    
    return this;
  }

  /**
   * Add date range filter
   */
  dateRange(field: string, start?: Date, end?: Date): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    
    if (start) {
      this.options.filters[`${field}_start`] = start.toISOString();
    }
    if (end) {
      this.options.filters[`${field}_end`] = end.toISOString();
    }
    
    return this;
  }

  /**
   * Add IN filter
   */
  in(field: string, values: unknown[]): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    this.options.filters[`${field}_in`] = values;
    return this;
  }

  /**
   * Add NOT IN filter
   */
  notIn(field: string, values: unknown[]): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    this.options.filters[`${field}_notIn`] = values;
    return this;
  }

  /**
   * Add search filter (full-text search)
   */
  search(fields: string[], query: string): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    this.options.filters._search = {
      fields,
      query,
    };
    return this;
  }

  /**
   * Add multiple sort fields
   */
  multiSort(sorts: Array<{ field: string; direction: 'asc' | 'desc' }>): this {
    this.options.sort = sorts.length > 0 ? sorts[0] : undefined;
    // Store additional sorts in filters for implementation
    if (sorts.length > 1) {
      if (!this.options.filters) {
        this.options.filters = {};
      }
      this.options.filters._sorts = sorts.slice(1);
    }
    return this;
  }

  /**
   * Invalidate query cache
   */
  async invalidateCache(): Promise<void> {
    if (this.cacheKey) {
      await cache.delete(this.cacheKey);
      logger.debug('Query cache invalidated', { cacheKey: this.cacheKey });
    }
  }
}

/**
 * Create an extended query builder
 */
export function createExtendedQueryBuilder(): ExtendedQueryBuilder {
  return new ExtendedQueryBuilder();
}

/**
 * Query performance monitor
 */
export class QueryPerformanceMonitor {
  private metrics: Map<string, { count: number; totalTime: number; avgTime: number }> = new Map();

  /**
   * Monitor query execution
   */
  async monitor<T>(
    queryName: string,
    executor: () => Promise<T>
  ): Promise<T> {
    const startTime = Date.now();
    
    try {
      const result = await executor();
      const duration = Date.now() - startTime;
      
      this.recordMetric(queryName, duration);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.recordMetric(queryName, duration);
      throw error;
    }
  }

  /**
   * Record metric
   */
  private recordMetric(queryName: string, duration: number): void {
    const existing = this.metrics.get(queryName) || { count: 0, totalTime: 0, avgTime: 0 };
    existing.count++;
    existing.totalTime += duration;
    existing.avgTime = existing.totalTime / existing.count;
    this.metrics.set(queryName, existing);
  }

  /**
   * Get metrics
   */
  getMetrics(): Record<string, { count: number; totalTime: number; avgTime: number }> {
    const result: Record<string, { count: number; totalTime: number; avgTime: number }> = {};
    for (const [key, value] of this.metrics.entries()) {
      result[key] = { ...value };
    }
    return result;
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.metrics.clear();
  }
}

// Singleton instance
export const queryPerformanceMonitor = new QueryPerformanceMonitor();

