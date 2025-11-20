import { ICache } from './cache.interface';
import { cache } from './index';
import logger from '../utils/logger';

/**
 * Cache warming strategy
 */
export interface CacheWarmingStrategy<T> {
  key: string;
  loader: () => Promise<T>;
  ttl?: number;
  priority?: number; // Higher priority = warmed first
}

/**
 * Cache warming service
 * Pre-loads frequently accessed data into cache
 */
export class CacheWarmer {
  constructor(private cacheInstance: ICache = cache) {}

  /**
   * Warm cache with multiple strategies
   */
  async warm(strategies: CacheWarmingStrategy<unknown>[]): Promise<void> {
    // Sort by priority (higher first)
    const sorted = strategies.sort((a, b) => (b.priority || 0) - (a.priority || 0));
    
    logger.info('Starting cache warming', { count: sorted.length });
    
    const results = await Promise.allSettled(
      sorted.map(async (strategy) => {
        try {
          const data = await strategy.loader();
          await this.cacheInstance.set(strategy.key, data, strategy.ttl);
          return { key: strategy.key, success: true };
        } catch (error) {
          logger.warn('Cache warming failed', { key: strategy.key, error });
          return { key: strategy.key, success: false, error };
        }
      })
    );
    
    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    logger.info('Cache warming completed', { 
      total: strategies.length, 
      successful,
      failed: strategies.length - successful 
    });
  }

  /**
   * Warm cache for a single strategy
   */
  async warmOne<T>(strategy: CacheWarmingStrategy<T>): Promise<void> {
    try {
      const data = await strategy.loader();
      await this.cacheInstance.set(strategy.key, data, strategy.ttl);
      logger.debug('Cache warmed', { key: strategy.key });
    } catch (error) {
      logger.warn('Cache warming failed', { key: strategy.key, error });
      throw error;
    }
  }
}

// Singleton instance
export const cacheWarmer = new CacheWarmer();

