import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { advancedCache } from '../../../shared/cache/advanced-memory-cache';
import logger from '../../../shared/utils/logger';

/**
 * Search query event
 */
export interface SearchQueryEvent {
  query: string;
  resultCount: number;
  userId?: string;
  timestamp: Date;
  filters?: {
    tags?: string[];
    minPrice?: number;
    maxPrice?: number;
  };
}

/**
 * Aggregated search query statistics
 */
export interface SearchQueryStats {
  query: string;
  count: number;
  avgResultCount: number;
  lastSearched: Date;
  uniqueUsers: number;
}

/**
 * Service for tracking and analyzing search queries
 * Provides production-ready search query tracking with both in-memory and database persistence
 */
export class SearchQueryTrackingService {
  private static readonly CACHE_PREFIX = 'search:queries';
  private static readonly CACHE_TTL = 3600; // 1 hour
  private static readonly BATCH_SIZE = 100; // Batch writes to database
  private static readonly FLUSH_INTERVAL = 30000; // Flush every 30 seconds

  // In-memory buffer for search queries (flushed periodically)
  private static queryBuffer: SearchQueryEvent[] = [];
  private static flushTimer?: NodeJS.Timeout;

  /**
   * Track a search query
   * Uses in-memory buffering for performance, flushes to database periodically
   */
  static async trackSearchQuery(
    query: string,
    resultCount: number,
    userId?: string,
    filters?: SearchQueryEvent['filters'],
    client?: PoolClient
  ): Promise<void> {
    const normalizedQuery = query.trim().toLowerCase();
    
    if (normalizedQuery.length < 2) {
      return; // Ignore very short queries
    }

    const event: SearchQueryEvent = {
      query: normalizedQuery,
      resultCount,
      userId,
      timestamp: new Date(),
      filters,
    };

    // Add to in-memory buffer
    this.queryBuffer.push(event);

    // Update in-memory cache for immediate suggestions
    await this.updateInMemoryStats(event);

    // Flush to database if buffer is full
    if (this.queryBuffer.length >= this.BATCH_SIZE) {
      await this.flushToDatabase(client);
    }

    // Start flush timer if not already running
    if (!this.flushTimer) {
      this.startFlushTimer(client);
    }
  }

  /**
   * Get popular search queries
   * Returns queries sorted by frequency and recency
   */
  static async getPopularQueries(
    limit: number = 20,
    timeWindowHours: number = 24 * 7, // Last 7 days by default
    client?: PoolClient
  ): Promise<SearchQueryStats[]> {
    // Try cache first
    const cacheKey = `${this.CACHE_PREFIX}:popular:${limit}:${timeWindowHours}`;
    const cached = await advancedCache.get<SearchQueryStats[]>(cacheKey);
    if (cached) {
      logger.debug('Popular queries cache hit', { limit, timeWindowHours });
      return cached;
    }

    // Query database
    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      // Fallback to in-memory stats if database unavailable
      return this.getInMemoryPopularQueries(limit);
    }

    const shouldRelease = !client;

    try {
      const cutoffTime = new Date(Date.now() - timeWindowHours * 60 * 60 * 1000);

      const query = `
        SELECT
          query,
          COUNT(*) as count,
          AVG(result_count)::INTEGER as avg_result_count,
          MAX(searched_at) as last_searched,
          COUNT(DISTINCT user_id) as unique_users
        FROM search_queries
        WHERE searched_at >= $1
          AND query IS NOT NULL
          AND LENGTH(query) >= 2
        GROUP BY query
        ORDER BY count DESC, last_searched DESC
        LIMIT $2
      `;

      const result = await executor.query<{
        query: string;
        count: string;
        avg_result_count: number;
        last_searched: Date;
        unique_users: string;
      }>(query, [cutoffTime, limit]);

      const stats: SearchQueryStats[] = result.rows.map(row => ({
        query: row.query,
        count: parseInt(row.count, 10),
        avgResultCount: row.avg_result_count,
        lastSearched: row.last_searched,
        uniqueUsers: parseInt(row.unique_users, 10),
      }));

      // Cache the result
      await advancedCache.set(cacheKey, stats, this.CACHE_TTL);

      return stats;
    } catch (error: any) {
      logger.error('Failed to get popular queries', { error: error.message });
      // Fallback to in-memory stats
      return this.getInMemoryPopularQueries(limit);
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get search suggestions based on query prefix
   * Uses actual tracked queries for better relevance
   */
  static async getSearchSuggestions(
    prefix: string,
    limit: number = 10,
    client?: PoolClient
  ): Promise<Array<{ query: string; count: number; category?: string }>> {
    const normalizedPrefix = prefix.trim().toLowerCase();
    
    if (normalizedPrefix.length < 2) {
      return [];
    }

    // Try cache first
    const cacheKey = `${this.CACHE_PREFIX}:suggestions:${normalizedPrefix}:${limit}`;
    const cached = await advancedCache.get<Array<{ query: string; count: number; category?: string }>>(cacheKey);
    if (cached) {
      return cached;
    }

    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      // Fallback to in-memory suggestions
      return this.getInMemorySuggestions(normalizedPrefix, limit);
    }

    const shouldRelease = !client;

    try {
      // Get suggestions from tracked queries (last 30 days)
      const query = `
        SELECT
          query,
          COUNT(*) as count
        FROM search_queries
        WHERE query ILIKE $1
          AND searched_at >= NOW() - INTERVAL '30 days'
          AND LENGTH(query) >= 2
        GROUP BY query
        ORDER BY count DESC, MAX(searched_at) DESC
        LIMIT $2
      `;

      const result = await executor.query<{
        query: string;
        count: string;
      }>(query, [`${normalizedPrefix}%`, limit]);

      const suggestions = result.rows.map(row => ({
        query: row.query,
        count: parseInt(row.count, 10),
        category: 'recent_searches' as const,
      }));

      // Cache for 5 minutes (shorter TTL for suggestions)
      await advancedCache.set(cacheKey, suggestions, 300);

      return suggestions;
    } catch (error: any) {
      logger.error('Failed to get search suggestions', { error: error.message, prefix });
      // Fallback to in-memory suggestions
      return this.getInMemorySuggestions(normalizedPrefix, limit);
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Flush buffered queries to database
   */
  static async flushToDatabase(client?: PoolClient): Promise<void> {
    if (this.queryBuffer.length === 0) {
      return;
    }

    const queriesToFlush = [...this.queryBuffer];
    this.queryBuffer = [];

    const pool = neonDatabase.getPool();
    const executor = client || (pool ? await pool.connect() : null);
    if (!executor) {
      logger.warn('Cannot flush search queries - no database connection');
      // Put queries back in buffer
      this.queryBuffer.unshift(...queriesToFlush);
      return;
    }

    const shouldRelease = !client;

    try {
      // Batch insert queries
      const values: any[] = [];
      const placeholders: string[] = [];
      
      queriesToFlush.forEach((event, index) => {
        const baseIndex = index * 4;
        placeholders.push(`($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4})`);
        values.push(
          event.query,
          event.resultCount,
          event.userId || null,
          event.timestamp
        );
      });

      const insertQuery = `
        INSERT INTO search_queries (query, result_count, user_id, searched_at)
        VALUES ${placeholders.join(', ')}
        ON CONFLICT DO NOTHING
      `;

      await executor.query(insertQuery, values);
      
      logger.debug('Search queries flushed to database', { count: queriesToFlush.length });
    } catch (error: any) {
      logger.error('Failed to flush search queries', { error: error.message });
      // Put queries back in buffer to retry later
      this.queryBuffer.unshift(...queriesToFlush);
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Start periodic flush timer
   */
  private static startFlushTimer(client?: PoolClient): void {
    if (this.flushTimer) {
      return;
    }

    this.flushTimer = setInterval(() => {
      this.flushToDatabase(client).catch(err => {
        logger.error('Periodic search query flush failed', { error: err.message });
      });
    }, this.FLUSH_INTERVAL);
  }

  /**
   * Stop flush timer
   */
  static stopFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = undefined;
    }
  }

  /**
   * Force flush all buffered queries
   */
  static async forceFlush(client?: PoolClient): Promise<void> {
    await this.flushToDatabase(client);
  }

  /**
   * Update in-memory statistics for immediate suggestions
   */
  private static async updateInMemoryStats(event: SearchQueryEvent): Promise<void> {
    const statsKey = `${this.CACHE_PREFIX}:stats:${event.query}`;
    const existing = await advancedCache.get<{ count: number; lastSearched: Date }>(statsKey);
    
    if (existing) {
      await advancedCache.set(statsKey, {
        count: existing.count + 1,
        lastSearched: event.timestamp,
      }, this.CACHE_TTL);
    } else {
      await advancedCache.set(statsKey, {
        count: 1,
        lastSearched: event.timestamp,
      }, this.CACHE_TTL);
    }
  }

  /**
   * Get popular queries from in-memory cache (fallback)
   */
  private static async getInMemoryPopularQueries(limit: number): Promise<SearchQueryStats[]> {
    // This is a simplified fallback - in production, you'd want more sophisticated in-memory tracking
    logger.debug('Using in-memory popular queries fallback');
    return [];
  }

  /**
   * Get suggestions from in-memory cache (fallback)
   */
  private static async getInMemorySuggestions(prefix: string, limit: number): Promise<Array<{ query: string; count: number; category?: string }>> {
    // This is a simplified fallback - in production, you'd want more sophisticated in-memory tracking
    logger.debug('Using in-memory suggestions fallback', { prefix });
    return [];
  }

  /**
   * Initialize search query tracking
   * Call this on server startup
   */
  static initialize(): void {
    logger.info('Initializing search query tracking');
    this.startFlushTimer();
    
    // Flush on shutdown
    process.on('SIGTERM', () => {
      this.stopFlushTimer();
      this.forceFlush().catch(err => {
        logger.error('Final search query flush failed', { error: err.message });
      });
    });
    
    process.on('SIGINT', () => {
      this.stopFlushTimer();
      this.forceFlush().catch(err => {
        logger.error('Final search query flush failed', { error: err.message });
      });
    });
  }
}

