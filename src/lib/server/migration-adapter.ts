/**
 * Migration Adapter Utilities
 * 
 * Utilities to help migrate Express controllers to Next.js route handlers
 * This provides compatibility layers and conversion utilities
 */

import { NextRequest, NextResponse } from 'next/server';
import { AuthenticatedUser } from '@/types/auth';
import { getAuthenticatedUser, requireAuth, requireRole } from '@/lib/server/api/auth';
import { BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError } from '@/lib/server/api/error-handler';
import { ApiResponseHelper } from '@/lib/server/api/response';

/**
 * Express-like request context for migration compatibility
 */
export interface ExpressLikeRequest {
  user?: AuthenticatedUser;
  body?: unknown;
  query: Record<string, string | string[] | undefined>;
  params: Record<string, string>;
  headers: {
    get: (name: string) => string | null;
  };
}

/**
 * Express-like response object for migration compatibility
 */
export class ExpressLikeResponse {
  private statusCode = 200;
  private headers: Map<string, string> = new Map();
  private data: unknown = null;

  status(code: number): this {
    this.statusCode = code;
    return this;
  }

  setHeader(name: string, value: string): this {
    this.headers.set(name.toLowerCase(), value);
    return this;
  }

  json(data: unknown): NextResponse {
    const response = NextResponse.json(data, { status: this.statusCode });
    
    // Set headers
    this.headers.forEach((value, key) => {
      response.headers.set(key, value);
    });
    
    return response;
  }

  send(data?: unknown): NextResponse {
    if (data) {
      return this.json(data);
    }
    return new NextResponse(null, { status: this.statusCode });
  }
}

/**
 * Convert Next.js request to Express-like request
 */
export async function toExpressRequest(
  request: NextRequest,
  params: Record<string, string> = {}
): Promise<ExpressLikeRequest> {
  // Parse query params
  const query: Record<string, string | string[] | undefined> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      query[key] = [existing, value];
    }
  });

  // Parse body if present
  let body: unknown = undefined;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      const contentType = request.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        body = await request.json();
      } else if (contentType?.includes('application/x-www-form-urlencoded')) {
        const formData = await request.formData();
        body = Object.fromEntries(formData.entries());
      } else if (contentType?.includes('multipart/form-data')) {
        body = await request.formData();
      }
    } catch (error) {
      // Body parsing failed, leave as undefined
    }
  }

  // Get authenticated user
  const user = await getAuthenticatedUser(request);

  return {
    user,
    body,
    query,
    params,
    headers: {
      get: (name: string) => request.headers.get(name),
    },
  };
}

/**
 * Convert Express controller to Next.js route handler
 * 
 * Usage:
 * ```typescript
 * export const GET = expressToNextHandler(OrderController.getOrders);
 * ```
 */
export function expressToNextHandler(
  controller: (req: ExpressLikeRequest, res: ExpressLikeResponse) => Promise<NextResponse> | NextResponse | void
) {
  return async (
    request: NextRequest,
    context: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse> => {
    const params = await context.params;
    const expressReq = await toExpressRequest(request, params);
    const expressRes = new ExpressLikeResponse();

    try {
      const result = await controller(expressReq, expressRes);
      
      // If controller returned a NextResponse directly, use it
      if (result instanceof NextResponse) {
        return result;
      }
      
      // Otherwise, use the response object
      return expressRes.json(expressRes.data);
    } catch (error) {
      // Handle errors
      if (error instanceof BadRequestError || 
          error instanceof UnauthorizedError || 
          error instanceof ForbiddenError || 
          error instanceof NotFoundError) {
        throw error; // Let error handler catch it
      }
      
      // Unknown error
      console.error('Controller error:', error);
      return ApiResponseHelper.error(
        'INTERNAL_SERVER_ERROR',
        error instanceof Error ? error.message : 'An unexpected error occurred',
        500
      );
    }
  };
}

/**
 * Wrap Express controller with error handling
 */
export function withExpressErrorHandler<T extends any[]>(
  handler: (req: ExpressLikeRequest, res: ExpressLikeResponse, ...args: T) => Promise<NextResponse> | NextResponse | void
) {
  return async (
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
    ...args: T
  ): Promise<NextResponse> => {
    try {
      const params = await context.params;
      const expressReq = await toExpressRequest(request, params);
      const expressRes = new ExpressLikeResponse();
      
      const result = await handler(expressReq, expressRes, ...args);
      
      if (result instanceof NextResponse) {
        return result;
      }
      
      return expressRes.json(expressRes.data);
    } catch (error) {
      if (error instanceof BadRequestError || 
          error instanceof UnauthorizedError || 
          error instanceof ForbiddenError || 
          error instanceof NotFoundError) {
        throw error;
      }
      
      console.error('Handler error:', error);
      return ApiResponseHelper.error(
        'INTERNAL_SERVER_ERROR',
        error instanceof Error ? error.message : 'An unexpected error occurred',
        500
      );
    }
  };
}

