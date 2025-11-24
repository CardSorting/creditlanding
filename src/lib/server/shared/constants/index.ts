/**
 * Application-wide constants
 */

export const API_VERSIONS = {
  V1: 'v1',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_CODES = {
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  APP_ERROR: 'APP_ERROR',
} as const;

export const RATE_LIMITS = {
  DEFAULT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  DEFAULT_MAX: 100,
  KNOWLEDGE_BASE_SEARCH_WINDOW_MS: 1 * 60 * 1000, // 1 minute
  KNOWLEDGE_BASE_SEARCH_MAX: 30,
  GEMINI_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  GEMINI_MAX: 10,
} as const;

export const REQUEST_LIMITS = {
  JSON_BODY_SIZE: '10mb',
  URL_ENCODED_BODY_SIZE: '10mb',
  GEMINI_REQUEST_SIZE: 10 * 1024 * 1024, // 10MB
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  KNOWLEDGE_BASE_MAX_LIMIT: 100,
  KNOWLEDGE_BASE_SEARCH_MAX_LIMIT: 50,
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  CREATOR: 'creator',
} as const;

export const DESIGN_VARIANTS = {
  ALPHA: 'alpha',
  BETA: 'beta',
} as const;

export const LISTING_STATUS = {
  ACTIVE: 'active',
  SOLD: 'sold',
  INACTIVE: 'inactive',
} as const;

// CORS constants
export * from './cors';

