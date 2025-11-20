import { IRepository } from '../interfaces';
import logger from '../utils/logger';

/**
 * Base Repository implementation
 * Provides common CRUD operations
 */
export abstract class BaseRepository<T, ID = string> implements IRepository<T, ID> {
  protected abstract modelName: string;

  /**
   * Find by ID
   */
  abstract findById(id: ID): Promise<T | null>;

  /**
   * Find all with optional filters
   */
  abstract findAll(filters?: Record<string, unknown>): Promise<T[]>;

  /**
   * Create a new entity
   */
  abstract create(data: Partial<T>): Promise<T>;

  /**
   * Update an entity
   */
  abstract update(id: ID, data: Partial<T>): Promise<T>;

  /**
   * Delete an entity
   */
  abstract delete(id: ID): Promise<boolean>;

  /**
   * Check if entity exists
   */
  async exists(id: ID): Promise<boolean> {
    const entity = await this.findById(id);
    return entity !== null;
  }

  /**
   * Count entities
   */
  abstract count(filters?: Record<string, unknown>): Promise<number>;

  /**
   * Log repository operations
   */
  protected log(operation: string, details?: Record<string, unknown>): void {
    logger.debug(`Repository operation: ${this.modelName}.${operation}`, {
      model: this.modelName,
      operation,
      ...details,
    });
  }
}

