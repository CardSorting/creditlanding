/**
 * Query builder utilities
 * Build complex queries in a type-safe way
 */

export interface QueryOptions {
  page?: number;
  limit?: number;
  offset?: number;
  sort?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  filters?: Record<string, unknown>;
}

export class QueryBuilder {
  protected options: QueryOptions = {};

  /**
   * Set pagination
   */
  paginate(page: number, limit: number): this {
    this.options.page = page;
    this.options.limit = limit;
    this.options.offset = (page - 1) * limit;
    return this;
  }

  /**
   * Set sorting
   */
  sort(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    this.options.sort = { field, direction };
    return this;
  }

  /**
   * Add filter
   */
  filter(field: string, value: unknown): this {
    if (!this.options.filters) {
      this.options.filters = {};
    }
    this.options.filters[field] = value;
    return this;
  }

  /**
   * Add multiple filters
   */
  filters(filters: Record<string, unknown>): this {
    this.options.filters = { ...this.options.filters, ...filters };
    return this;
  }

  /**
   * Build query options
   */
  build(): QueryOptions {
    return { ...this.options };
  }

  /**
   * Reset builder
   */
  reset(): this {
    this.options = {};
    return this;
  }
}

/**
 * Create a new query builder
 */
export function createQueryBuilder(): QueryBuilder {
  return new QueryBuilder();
}

