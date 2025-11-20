/**
 * Repository test utilities
 * Helpers for testing repositories
 */

import { BaseRepository } from './base-repository';

/**
 * Mock repository for testing
 */
export class MockRepository<T, ID = string> extends BaseRepository<T, ID> {
  protected modelName = 'Mock';
  private data = new Map<ID, T>();
  private idCounter = 0;

  async findById(id: ID): Promise<T | null> {
    return this.data.get(id) || null;
  }

  async findAll(filters?: Record<string, unknown>): Promise<T[]> {
    let results = Array.from(this.data.values());
    
    if (filters) {
      results = results.filter(item => {
        return Object.entries(filters).every(([key, value]) => {
          return (item as Record<string, unknown>)[key] === value;
        });
      });
    }
    
    return results;
  }

  async create(data: Partial<T>): Promise<T> {
    const id = (++this.idCounter).toString() as ID;
    const entity = { ...data, id } as T;
    this.data.set(id, entity);
    return entity;
  }

  async update(id: ID, data: Partial<T>): Promise<T> {
    const existing = this.data.get(id);
    if (!existing) {
      throw new Error(`Entity with id ${id} not found`);
    }
    const updated = { ...existing, ...data } as T;
    this.data.set(id, updated);
    return updated;
  }

  async delete(id: ID): Promise<boolean> {
    return this.data.delete(id);
  }

  async count(filters?: Record<string, unknown>): Promise<number> {
    if (!filters) {
      return this.data.size;
    }
    const results = await this.findAll(filters);
    return results.length;
  }

  /**
   * Clear all data (for testing)
   */
  clear(): void {
    this.data.clear();
    this.idCounter = 0;
  }

  /**
   * Seed test data
   */
  seed(data: T[]): void {
    for (const item of data) {
      const id = (item as Record<string, unknown>).id as ID;
      if (id) {
        this.data.set(id, item);
      }
    }
  }
}

