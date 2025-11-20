import { PaginationMeta, PaginationQuery } from '../types/common';

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

/**
 * Parse pagination query parameters with validation
 */
export function parsePagination(query: PaginationQuery): PaginationOptions {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10', 10) || 10));
  
  return { page, limit };
}

/**
 * Apply pagination to an array
 */
export function paginate<T>(
  items: T[],
  options: PaginationOptions
): PaginationResult<T> {
  const { page, limit } = options;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = items.slice(startIndex, endIndex);
  const total = items.length;
  const totalPages = Math.ceil(total / limit);

  return {
    data: paginatedItems,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: endIndex < total,
      hasPrev: page > 1,
    },
  };
}
