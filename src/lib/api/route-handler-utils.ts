/**
 * Enhanced Route Handler Utilities
 * World-class Next.js 15 route handler patterns and utilities
 * 
 * Provides comprehensive utilities for creating type-safe, performant route handlers
 */

import { NextRequest, NextResponse } from 'next/server';
import type { ZodSchema } from 'zod';
import { withErrorHandler } from './error-handler';
import { getAuthenticatedUser, requireAuth, requireRole, requireAdmin } from './auth';
import { ApiResponseHelper } from './response';
import { apiRouteConfig } from './route-config';
import type { AuthenticatedUser } from '@/types/auth';

/**
 * Route handler context with all utilities
 */
export interface RouteHandlerContext {
  request: NextRequest;
  user?: AuthenticatedUser;
  params: Record<string, string>;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}

/**
 * Create a typed route handler with automatic context creation
 */
export function createTypedRouteHandler<TParams extends Record<string, string> = Record<string, string>>(
  handler: (
    context: RouteHandlerContext
  ) => Promise<NextResponse>,
  options?: {
    requireAuth?: boolean;
    requireRole?: ('admin' | 'creator')[];
    requireAdmin?: boolean;
    validateParams?: ZodSchema<TParams>;
    validateQuery?: ZodSchema;
    validateBody?: ZodSchema;
    routeConfig?: typeof apiRouteConfig.dynamic;
  }
) {
  return withErrorHandler(async (
    request: NextRequest,
    { params }: { params: Promise<TParams> }
  ) => {
    // Await params (Next.js 15 requirement)
    const resolvedParams = await params;
    
    // Extract query parameters
    const { searchParams } = request.nextUrl;
    const query: Record<string, string | string[] | undefined> = {};
    for (const [key, value] of searchParams.entries()) {
      query[key] = searchParams.getAll(key).length > 1 
        ? searchParams.getAll(key)
        : value;
    }
    
    // Parse body if present
    let body: unknown;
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
      } catch {
        body = undefined;
      }
    }
    
    // Validate params if schema provided
    if (options?.validateParams) {
      options.validateParams.parse(resolvedParams);
    }
    
    // Validate query if schema provided
    if (options?.validateQuery) {
      options.validateQuery.parse(query);
    }
    
    // Validate body if schema provided
    if (options?.validateBody && body) {
      body = options.validateBody.parse(body);
    }
    
    // Handle authentication requirements
    let user: AuthenticatedUser | undefined;
    if (options?.requireAuth || options?.requireRole || options?.requireAdmin) {
      if (options.requireAdmin) {
        user = await requireAdmin(request);
      } else if (options.requireRole) {
        user = await requireRole(request, ...options.requireRole);
      } else {
        user = await requireAuth(request);
      }
    } else {
      const authUser = await getAuthenticatedUser(request);
      user = authUser ?? undefined;
    }
    
    // Create context
    const context: RouteHandlerContext = {
      request,
      user,
      params: resolvedParams,
      query,
      body,
    };
    
    // Call handler
    return handler(context);
  });
}

/**
 * Create a simple GET handler with automatic authentication
 */
export function createGetHandler<TParams extends Record<string, string> = Record<string, string>>(
  handler: (context: RouteHandlerContext) => Promise<NextResponse>,
  options?: {
    requireAuth?: boolean;
    requireRole?: ('admin' | 'creator')[];
    requireAdmin?: boolean;
    validateParams?: ZodSchema<TParams>;
    validateQuery?: ZodSchema;
    routeConfig?: typeof apiRouteConfig.dynamic;
  }
) {
  const routeHandler = createTypedRouteHandler(handler, options);
  
  // Export GET handler
  const GET = routeHandler;
  
  // Export config if provided
  if (options?.routeConfig) {
    (GET as any).config = options.routeConfig;
  } else {
    (GET as any).config = apiRouteConfig.dynamic;
  }
  
  return { GET };
}

/**
 * Create a simple POST handler with automatic authentication and validation
 */
export function createPostHandler<TParams extends Record<string, string> = Record<string, string>>(
  handler: (context: RouteHandlerContext) => Promise<NextResponse>,
  options?: {
    requireAuth?: boolean;
    requireRole?: ('admin' | 'creator')[];
    requireAdmin?: boolean;
    validateParams?: ZodSchema<TParams>;
    validateBody?: ZodSchema;
    routeConfig?: typeof apiRouteConfig.dynamic;
  }
) {
  const routeHandler = createTypedRouteHandler(handler, options);
  
  // Export POST handler
  const POST = routeHandler;
  
  // Export config if provided
  if (options?.routeConfig) {
    (POST as any).config = options.routeConfig;
  } else {
    (POST as any).config = apiRouteConfig.dynamic;
  }
  
  return { POST };
}

/**
 * Create handlers for multiple HTTP methods
 */
export function createRouteHandlers<TParams extends Record<string, string> = Record<string, string>>(
  handlers: {
    GET?: (context: RouteHandlerContext) => Promise<NextResponse>;
    POST?: (context: RouteHandlerContext) => Promise<NextResponse>;
    PUT?: (context: RouteHandlerContext) => Promise<NextResponse>;
    PATCH?: (context: RouteHandlerContext) => Promise<NextResponse>;
    DELETE?: (context: RouteHandlerContext) => Promise<NextResponse>;
  },
  options?: {
    requireAuth?: boolean;
    requireRole?: ('admin' | 'creator')[];
    requireAdmin?: boolean;
    validateParams?: ZodSchema<TParams>;
    validateQuery?: ZodSchema;
    validateBody?: ZodSchema;
    routeConfig?: typeof apiRouteConfig.dynamic;
  }
) {
  const exports: Record<string, any> = {};
  
  // Create handlers for each method
  if (handlers.GET) {
    exports.GET = createTypedRouteHandler(handlers.GET, options);
  }
  if (handlers.POST) {
    exports.POST = createTypedRouteHandler(handlers.POST, options);
  }
  if (handlers.PUT) {
    exports.PUT = createTypedRouteHandler(handlers.PUT, options);
  }
  if (handlers.PATCH) {
    exports.PATCH = createTypedRouteHandler(handlers.PATCH, options);
  }
  if (handlers.DELETE) {
    exports.DELETE = createTypedRouteHandler(handlers.DELETE, options);
  }
  
  // Export config
  exports.config = options?.routeConfig || apiRouteConfig.dynamic;
  
  return exports;
}

/**
 * Helper to create success response
 */
export function successResponse<T>(data: T, message?: string): NextResponse {
  return ApiResponseHelper.success(data, message);
}

/**
 * Helper to create created response (201)
 */
export function createdResponse<T>(data: T, message?: string): NextResponse {
  return ApiResponseHelper.created(data, message);
}

/**
 * Helper to create error response
 */
export function errorResponse(error: string, statusCode: number = 400): NextResponse {
  return ApiResponseHelper.error(error, undefined, statusCode);
}

