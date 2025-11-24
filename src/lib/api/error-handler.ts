import { NextRequest, NextResponse } from 'next/server';
import { ApiResponseHelper } from './response';

/**
 * App Error class for API routes
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code: string = 'APP_ERROR',
    public isOperational: boolean = true,
    public details?: Record<string, unknown> | unknown[]
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error classes for common HTTP errors
 */
export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request', details?: Record<string, unknown> | unknown[]) {
    super(message, 400, 'BAD_REQUEST', true, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED', true);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'FORBIDDEN', true);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND', true);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict', details?: Record<string, unknown> | unknown[]) {
    super(message, 409, 'CONFLICT', true, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 500, 'INTERNAL_SERVER_ERROR', false);
  }
}

/**
 * Async error handler wrapper for Next.js route handlers
 * Catches errors and converts them to proper API responses
 */
export function withErrorHandler<T extends any[]>(
  handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: T): Promise<NextResponse> => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      // Handle known AppError instances
      if (error instanceof AppError) {
        return ApiResponseHelper.error(
          error.code,
          error.message,
          error.statusCode,
          error.details
        );
      }

      // Handle unknown errors
      const isDevelopment = process.env.NODE_ENV === 'development';
      const message = isDevelopment && error instanceof Error
        ? error.message
        : 'An unexpected error occurred';

      console.error('API route error:', error);
      
      return ApiResponseHelper.error(
        'INTERNAL_SERVER_ERROR',
        message,
        500
      );
    }
  };
}

