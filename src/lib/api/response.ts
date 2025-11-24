import { NextResponse } from 'next/server';

/**
 * Standardized API response types for Next.js
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  details?: Record<string, unknown> | unknown[];
}

/**
 * Next.js API Response Helper
 * Provides standardized response formatting for API routes
 */
export class ApiResponseHelper {
  static success<T>(
    data: T,
    message?: string,
    statusCode: number = 200
  ): NextResponse<ApiResponse<T>> {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
    return NextResponse.json(response, { status: statusCode });
  }

  static error(
    error: string,
    message?: string,
    statusCode: number = 500,
    details?: Record<string, unknown> | unknown[]
  ): NextResponse<ApiResponse<never>> {
    const response: ApiResponse<never> = {
      success: false,
      error,
      message,
      timestamp: new Date().toISOString(),
      ...(details !== undefined ? { details } : {}),
    };
    return NextResponse.json(response, { status: statusCode });
  }

  static created<T>(
    data: T,
    message?: string
  ): NextResponse<ApiResponse<T>> {
    return this.success(data, message, 201);
  }

  static noContent(): NextResponse {
    return new NextResponse(null, { status: 204 });
  }

  static notFound(
    message: string = 'Resource not found',
    error: string = 'NOT_FOUND'
  ): NextResponse<ApiResponse<never>> {
    return this.error(error, message, 404);
  }

  static badRequest(
    message: string = 'Bad request',
    error: string = 'BAD_REQUEST',
    details?: Record<string, unknown> | unknown[]
  ): NextResponse<ApiResponse<never>> {
    return this.error(error, message, 400, details);
  }

  static unauthorized(
    message: string = 'Authentication required',
    error: string = 'UNAUTHORIZED'
  ): NextResponse<ApiResponse<never>> {
    return this.error(error, message, 401);
  }

  static forbidden(
    message: string = 'Insufficient permissions',
    error: string = 'FORBIDDEN'
  ): NextResponse<ApiResponse<never>> {
    return this.error(error, message, 403);
  }
}

