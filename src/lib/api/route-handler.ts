/**
 * Next.js Route Handler Utilities
 * World-class patterns for Next.js 15+ route handlers
 */

import { NextRequest, NextResponse } from 'next/server';
import { RouteContext } from './middleware';

/**
 * Route handler function type with proper Next.js 15 async params
 */
export type RouteHandler<TParams extends Record<string, string> = Record<string, string>> = (
  request: NextRequest,
  context: { params: Promise<TParams> }
) => Promise<NextResponse>;

/**
 * Route handler without params
 */
export type SimpleRouteHandler = (
  request: NextRequest
) => Promise<NextResponse>;

/**
 * Route segment config for Next.js optimization
 * Use this to configure caching, revalidation, and runtime
 */
export interface RouteConfig {
  /**
   * Dynamic route segment config
   * 'force-dynamic' | 'force-static' | 'auto'
   */
  dynamic?: 'force-dynamic' | 'force-static' | 'auto';
  
  /**
   * Dynamic params config
   * true = all params are dynamic
   * false = all params are static
   * string[] = specific params are dynamic
   */
  dynamicParams?: boolean | string[];
  
  /**
   * Revalidation time in seconds
   */
  revalidate?: number | false;
  
  /**
   * Runtime: 'nodejs' | 'edge'
   */
  runtime?: 'nodejs' | 'edge';
  
  /**
   * Preferred region for edge runtime
   */
  preferredRegion?: 'auto' | 'global' | 'home' | string[];
  
  /**
   * Maximum duration in seconds (Vercel)
   */
  maxDuration?: number;
  
  /**
   * Fetch cache config
   */
  fetchCache?: 'auto' | 'default-cache' | 'only-cache' | 'force-cache' | 'force-no-store' | 'default-no-store' | 'only-no-store';
}

/**
 * Create route segment config export
 * Use this in route.ts files: export const config = createRouteConfig({...})
 */
export function createRouteConfig(config: RouteConfig): RouteConfig {
  return config;
}

/**
 * Common route configs
 */
export const RouteConfigs = {
  /**
   * Dynamic API route (default for most API routes)
   */
  dynamic: createRouteConfig({
    dynamic: 'force-dynamic',
    runtime: 'nodejs',
  }),

  /**
   * Static route (for read-only endpoints)
   */
  static: createRouteConfig({
    dynamic: 'force-static',
    revalidate: 3600, // 1 hour
  }),

  /**
   * Edge runtime route (for low-latency endpoints)
   */
  edge: createRouteConfig({
    runtime: 'edge',
    preferredRegion: 'auto',
  }),

  /**
   * ISR route (Incremental Static Regeneration)
   */
  isr: (seconds: number = 60) => createRouteConfig({
    dynamic: 'force-static',
    revalidate: seconds,
  }),

  /**
   * No cache route (for real-time data)
   */
  noCache: createRouteConfig({
    dynamic: 'force-dynamic',
    fetchCache: 'force-no-store',
  }),
};

/**
 * Add CORS headers to response
 */
export function addCorsHeaders(response: NextResponse, origin?: string): NextResponse {
  const allowedOrigin = origin || '*';
  
  response.headers.set('Access-Control-Allow-Origin', allowedOrigin);
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400');
  
  return response;
}

/**
 * Handle OPTIONS request for CORS preflight
 */
export function handleCorsPreflight(request: NextRequest): NextResponse {
  const origin = request.headers.get('origin');
  const response = new NextResponse(null, { status: 204 });
  return addCorsHeaders(response, origin || undefined);
}

/**
 * Get request metadata for logging
 */
export function getRequestMetadata(request: NextRequest): {
  method: string;
  pathname: string;
  searchParams: URLSearchParams;
  userAgent: string | null;
  ip: string | null;
} {
  return {
    method: request.method,
    pathname: request.nextUrl.pathname,
    searchParams: request.nextUrl.searchParams,
    userAgent: request.headers.get('user-agent'),
    ip: request.headers.get('x-forwarded-for') || 
        request.headers.get('x-real-ip') || 
        null,
  };
}

/**
 * Create a typed route handler wrapper with metadata
 */
export function createRouteHandler<TParams extends Record<string, string> = Record<string, string>>(
  handler: RouteHandler<TParams>,
  config?: RouteConfig
) {
  const wrappedHandler = handler;
  
  // Export config if provided
  if (config) {
    (wrappedHandler as any).config = config;
  }
  
  return wrappedHandler;
}

