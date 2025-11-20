/**
 * Base service interface
 * All domain services should implement this interface for consistency
 */

export interface IService {
  /**
   * Initialize service (e.g., database tables, caches)
   */
  initialize?(): Promise<void>;
  
  /**
   * Cleanup service resources
   */
  cleanup?(): Promise<void>;
}

/**
 * Repository interface pattern
 */
export interface IRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  findAll(filters?: Record<string, unknown>): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: ID, data: Partial<T>): Promise<T>;
  delete(id: ID): Promise<boolean>;
}

/**
 * Service with pagination support
 */
export interface IPaginatedService<T> {
  findMany(params: {
    page?: number;
    limit?: number;
    filters?: Record<string, unknown>;
  }): Promise<{
    data: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>;
}

