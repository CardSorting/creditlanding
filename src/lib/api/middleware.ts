/**
 * Next.js API Route Middleware Utilities
 * Provides Express-like middleware patterns adapted for Next.js route handlers
 */

import { NextRequest, NextResponse } from 'next/server';
import { z, ZodSchema } from 'zod';
import { AuthenticatedUser } from '@/types/auth';
import { getAuthenticatedUser, requireAuth, requireRole } from './auth';
import { BadRequestError, UnauthorizedError, ForbiddenError } from './error-handler';
import { ApiResponseHelper } from './response';

/**
 * Request context for Next.js routes
 */
export interface RouteContext {
  request: NextRequest;
  user?: AuthenticatedUser;
  params: Record<string, string>;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}

/**
 * Route handler function type
 */
export type RouteHandler = (context: RouteContext) => Promise<NextResponse>;

/**
 * Middleware function type
 */
export type Middleware = (
  context: RouteContext,
  next: () => Promise<NextResponse>
) => Promise<NextResponse>;

/**
 * Compose multiple middlewares into a single middleware
 */
export function compose(...middlewares: Middleware[]): Middleware {
  return async (context: RouteContext, next: () => Promise<NextResponse>) => {
    let index = -1;

    async function dispatch(i: number): Promise<NextResponse> {
      if (i <= index) {
        throw new Error('next() called multiple times');
      }
      index = i;

      if (i === middlewares.length) {
        return next();
      }

      const middleware = middlewares[i];
      return middleware(context, () => dispatch(i + 1));
    }

    return dispatch(0);
  };
}

/**
 * Extract route parameters from Next.js request
 */
export function extractParams(request: NextRequest): Record<string, string> {
  // In Next.js App Router, params are passed separately in route handlers
  // This is a helper for when we need to extract from URL
  const pathname = request.nextUrl.pathname;
  const segments = pathname.split('/').filter(Boolean);
  
  // This is a simplified version - actual params come from route handler context
  return {};
}

/**
 * Extract query parameters from Next.js request
 */
export function extractQuery(request: NextRequest): Record<string, string | string[] | undefined> {
  const { searchParams } = request.nextUrl;
  const query: Record<string, string | string[] | undefined> = {};
  
  for (const [key, value] of searchParams.entries()) {
    if (query[key]) {
      const existing = query[key];
      query[key] = Array.isArray(existing) 
        ? [...existing, value]
        : [existing as string, value];
    } else {
      query[key] = value;
    }
  }
  
  return query;
}

/**
 * Parse request body from Next.js request
 */
export async function parseBody(request: NextRequest): Promise<unknown> {
  try {
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      return await request.json();
    }
    
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData();
      const body: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        body[key] = value;
      }
      return body;
    }
    
    if (contentType.includes('multipart/form-data')) {
      return await request.formData();
    }
    
    // Try JSON as fallback
    try {
      return await request.json();
    } catch {
      return null;
    }
  } catch {
    return null;
  }
}

/**
 * Create route context from Next.js request
 */
export async function createContext(
  request: NextRequest,
  params: Record<string, string> = {}
): Promise<RouteContext> {
  const query = extractQuery(request);
  const body = await parseBody(request);
  
  return {
    request,
    params,
    query,
    body,
  };
}

/**
 * Authentication middleware - attaches user to context
 */
export const withAuth: Middleware = async (context, next) => {
  const user = await getAuthenticatedUser(context.request);
  context.user = user || undefined;
  return next();
};

/**
 * Require authentication middleware - throws if not authenticated
 */
export const requireAuthMiddleware: Middleware = async (context, next) => {
  try {
    const user = await requireAuth(context.request);
    context.user = user;
    return next();
  } catch (error) {
    if (error instanceof Error && error.message === 'Authentication required') {
      throw new UnauthorizedError();
    }
    throw error;
  }
};

/**
 * Require role middleware - throws if user doesn't have required role
 */
export function requireRoleMiddleware(...roles: ('admin' | 'creator')[]): Middleware {
  return async (context, next) => {
    try {
      const user = await requireRole(context.request, ...roles);
      context.user = user;
      return next();
    } catch (error) {
      if (error instanceof Error && error.message === 'Insufficient permissions') {
        throw new ForbiddenError();
      }
      throw error;
    }
  };
}

/**
 * Validation middleware - validates body, query, and params
 */
export function validateMiddleware(schema: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}): Middleware {
  return async (context, next) => {
    try {
      if (schema.body && context.body) {
        context.body = schema.body.parse(context.body);
      }
      
      if (schema.query) {
        context.query = schema.query.parse(context.query);
      }
      
      if (schema.params) {
        context.params = schema.params.parse(context.params);
      }
      
      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const details: Record<string, string[]> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          if (!details[path]) {
            details[path] = [];
          }
          details[path].push(err.message);
        });
        throw new BadRequestError('Validation failed', details);
      }
      throw error;
    }
  };
}

/**
 * Create a route handler with middleware support
 */
export function createRouteHandler(
  handler: RouteHandler,
  ...middlewares: Middleware[]
): (request: NextRequest, context: { params: Record<string, string> }) => Promise<NextResponse> {
  return async (request: NextRequest, { params }: { params: Record<string, string> }) => {
    const context = await createContext(request, params);
    
    const composed = compose(...middlewares);
    
    return composed(context, async () => {
      return handler(context);
    });
  };
}

/**
 * Note: In Next.js App Router, route handlers are exported directly as named exports (GET, POST, etc.)
 * These helpers are for internal use within route handlers
 */

