import { ICache } from './cache.interface';
import { cache } from './index';
import { domainEvents, DomainEventType } from '../events';
import { CacheKeyBuilder } from './cache.interface';
import logger from '../utils/logger';

/**
 * Cache invalidation rule
 */
export interface InvalidationRule {
  eventType: DomainEventType;
  pattern: (event: unknown) => string[]; // Returns cache keys to invalidate
}

/**
 * Cache invalidation service
 * Automatically invalidates cache based on domain events
 */
export class CacheInvalidator {
  private rules: InvalidationRule[] = [];
  private keyRegistry = new Set<string>(); // Track cache keys for pattern invalidation

  constructor(private cacheInstance: ICache = cache) {
    this.setupEventListeners();
  }

  /**
   * Register an invalidation rule
   */
  registerRule(rule: InvalidationRule): void {
    this.rules.push(rule);
    logger.debug('Cache invalidation rule registered', { eventType: rule.eventType });
  }

  /**
   * Register a cache key for tracking
   */
  registerKey(key: string): void {
    this.keyRegistry.add(key);
  }

  /**
   * Invalidate cache by key pattern
   */
  async invalidatePattern(pattern: string): Promise<number> {
    let invalidated = 0;
    
    for (const key of this.keyRegistry) {
      if (key.startsWith(pattern) || key.includes(pattern)) {
        await this.cacheInstance.delete(key);
        this.keyRegistry.delete(key);
        invalidated++;
      }
    }
    
    if (invalidated > 0) {
      logger.debug('Cache invalidated by pattern', { pattern, count: invalidated });
    }
    
    return invalidated;
  }

  /**
   * Invalidate cache by domain
   */
  async invalidateDomain(domain: string): Promise<number> {
    const pattern = `${domain}:`;
    return this.invalidatePattern(pattern);
  }

  /**
   * Invalidate cache by resource
   */
  async invalidateResource(domain: string, resource: string): Promise<number> {
    const pattern = `${domain}:${resource}:`;
    return this.invalidatePattern(pattern);
  }

  /**
   * Invalidate specific keys
   */
  async invalidateKeys(keys: string[]): Promise<void> {
    await Promise.all(keys.map(async (key) => {
      await this.cacheInstance.delete(key);
      this.keyRegistry.delete(key);
    }));
    
    logger.debug('Cache keys invalidated', { count: keys.length });
  }

  /**
   * Setup event listeners for automatic invalidation
   */
  private setupEventListeners(): void {
    // Listen to all registered event types
    for (const rule of this.rules) {
      domainEvents.on(rule.eventType, async (event) => {
        try {
          const keysToInvalidate = rule.pattern(event);
          await this.invalidateKeys(keysToInvalidate);
        } catch (error) {
          logger.error('Cache invalidation failed', { 
            eventType: rule.eventType, 
            error 
          });
        }
      });
    }
  }
}

// Singleton instance
export const cacheInvalidator = new CacheInvalidator();

// Register default invalidation rules
cacheInvalidator.registerRule({
  eventType: DomainEventType.LISTING_CREATED,
  pattern: (event: any) => {
    return [
      CacheKeyBuilder.create().domain('marketplace').resource('listings').build(),
    ];
  },
});

cacheInvalidator.registerRule({
  eventType: DomainEventType.LISTING_UPDATED,
  pattern: (event: any) => {
    const keys: string[] = [
      CacheKeyBuilder.create().domain('marketplace').resource('listings').build(),
    ];
    if (event.payload?.listingId) {
      keys.push(
        CacheKeyBuilder.create()
          .domain('marketplace')
          .resource('listing')
          .id(event.payload.listingId)
          .build()
      );
    }
    return keys;
  },
});

cacheInvalidator.registerRule({
  eventType: DomainEventType.DESIGN_CREATED,
  pattern: () => {
    return [
      CacheKeyBuilder.create().domain('designs').resource('designs').build(),
    ];
  },
});

cacheInvalidator.registerRule({
  eventType: DomainEventType.DESIGN_UPDATED,
  pattern: (event: any) => {
    const keys: string[] = [
      CacheKeyBuilder.create().domain('designs').resource('designs').build(),
    ];
    if (event.payload?.designId) {
      keys.push(
        CacheKeyBuilder.create()
          .domain('designs')
          .resource('design')
          .id(event.payload.designId)
          .build()
      );
    }
    return keys;
  },
});

