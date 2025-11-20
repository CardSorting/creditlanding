/**
 * Common shared types
 */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  details?: Record<string, unknown> | unknown[];
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface QueryFilters {
  search?: string;
  sort?: string;
  [key: string]: unknown;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  offset?: string;
}

