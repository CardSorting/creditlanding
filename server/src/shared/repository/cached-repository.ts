import { BaseRepository } from './base-repository';
import { ICache } from '../cache';
import { cache, CacheKeyBuilder } from '../cache';
import logger from '../utils/logger';

/**
 * Cached repository wrapper
 * Adds caching layer to any repository
 */
export class CachedRepository<T, ID = string> extends BaseRepository<T, ID> {
  protected modelName: string;

  constructor(
    protected repository: BaseRepository<T, ID>,
    protected cacheInstance: ICache = cache,
    protected cacheTTL: number = 3600
  ) {
    super();
    // Extract modelName from the wrapped repository
    this.modelName = (repository as any).modelName || 'Unknown';
  }

  protected buildCacheKey(id: ID): string {
    return CacheKeyBuilder
      .create()
      .domain('repository')
      .resource(this.modelName.toLowerCase())
      .id(String(id))
      .build();
  }

  async findById(id: ID): Promise<T | null> {
    const cacheKey = this.buildCacheKey(id);
    
    // Try cache first
    const cached = await this.cacheInstance.get<T>(cacheKey);
    if (cached !== null) {
      logger.debug('Cache hit', { model: this.modelName, id });
      return cached;
    }
    
    // Cache miss - query repository
    logger.debug('Cache miss', { model: this.modelName, id });
    const entity = await this.repository.findById(id);
    
    // Cache result
    if (entity) {
      await this.cacheInstance.set(cacheKey, entity, this.cacheTTL);
    }
    
    return entity;
  }

  async findAll(filters?: Record<string, unknown>): Promise<T[]> {
    // For lists, we might want different caching strategy
    // For now, just delegate to repository
    return this.repository.findAll(filters);
  }

  async create(data: Partial<T>): Promise<T> {
    const entity = await this.repository.create(data);
    
    // Cache the new entity
    const entityId = (entity as any).id as ID;
    const cacheKey = this.buildCacheKey(entityId);
    await this.cacheInstance.set(cacheKey, entity, this.cacheTTL);
    
    // Invalidate list caches
    await this.invalidateListCache();
    
    return entity;
  }

  async update(id: ID, data: Partial<T>): Promise<T> {
    const entity = await this.repository.update(id, data);
    
    // Update cache
    const cacheKey = this.buildCacheKey(id);
    await this.cacheInstance.set(cacheKey, entity, this.cacheTTL);
    
    // Invalidate list caches
    await this.invalidateListCache();
    
    return entity;
  }

  async delete(id: ID): Promise<boolean> {
    const result = await this.repository.delete(id);
    
    if (result) {
      // Remove from cache
      const cacheKey = this.buildCacheKey(id);
      await this.cacheInstance.delete(cacheKey);
      
      // Invalidate list caches
      await this.invalidateListCache();
    }
    
    return result;
  }

  async count(filters?: Record<string, unknown>): Promise<number> {
    return this.repository.count(filters);
  }

  /**
   * Invalidate list cache
   */
  private async invalidateListCache(): Promise<void> {
    const listCacheKey = CacheKeyBuilder
      .create()
      .domain('repository')
      .resource(`${this.modelName.toLowerCase()}:list`)
      .build();
    
    await this.cacheInstance.delete(listCacheKey);
  }

  /**
   * Clear all cache for this repository
   */
  async clearCache(): Promise<void> {
    // This would need key tracking to be fully effective
    // For now, it's a placeholder
    logger.debug('Cache cleared', { model: this.modelName });
  }
}

