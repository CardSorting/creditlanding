import { Request } from 'express';

/**
 * Request transformer utilities
 * Transform and normalize request data
 */

export class RequestTransformer {
  /**
   * Extract pagination params from query
   */
  static extractPagination(query: Record<string, unknown>): {
    page: number;
    limit: number;
    offset: number;
  } {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  }

  /**
   * Extract sort params from query
   */
  static extractSort(query: Record<string, unknown>): {
    field: string;
    direction: 'asc' | 'desc';
  } | null {
    const sort = query.sort as string | undefined;
    if (!sort) return null;

    const [field, direction = 'asc'] = sort.split(':');
    return {
      field,
      direction: direction.toLowerCase() === 'desc' ? 'desc' : 'asc',
    };
  }

  /**
   * Extract filters from query (exclude pagination and sort)
   */
  static extractFilters(
    query: Record<string, unknown>,
    excludeKeys: string[] = ['page', 'limit', 'offset', 'sort']
  ): Record<string, unknown> {
    const filters: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(query)) {
      if (!excludeKeys.includes(key) && value !== undefined && value !== null) {
        filters[key] = value;
      }
    }

    return filters;
  }

  /**
   * Extract user ID from request
   */
  static extractUserId(req: Request): string | undefined {
    return req.user?.id;
  }

  /**
   * Extract user role from request
   */
  static extractUserRole(req: Request): string | undefined {
    return req.user?.role;
  }
}

