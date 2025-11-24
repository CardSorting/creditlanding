/**
 * Cache interface for abstraction
 */

export interface ICache {
  /**
   * Get a value from cache
   */
  get<T>(key: string): Promise<T | null>;
  
  /**
   * Set a value in cache
   */
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  
  /**
   * Delete a value from cache
   */
  delete(key: string): Promise<void>;
  
  /**
   * Clear all cache
   */
  clear(): Promise<void>;
  
  /**
   * Check if key exists
   */
  has(key: string): Promise<boolean>;
}

/**
 * Cache key builder
 */
export class CacheKeyBuilder {
  private parts: string[] = [];
  
  static create(): CacheKeyBuilder {
    return new CacheKeyBuilder();
  }
  
  domain(domain: string): this {
    this.parts.push(domain);
    return this;
  }
  
  resource(resource: string): this {
    this.parts.push(resource);
    return this;
  }
  
  id(id: string): this {
    this.parts.push(id);
    return this;
  }
  
  filter(filter: Record<string, unknown>): this {
    const filterStr = Object.entries(filter)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join('|');
    this.parts.push(filterStr);
    return this;
  }
  
  build(): string {
    return this.parts.join(':');
  }
}

