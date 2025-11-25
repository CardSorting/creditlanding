/**
 * Route Middleware System
 *
 * Express-like middleware system for routes.
 * Allows chaining middleware functions for route processing.
 *
 * Middleware can:
 * - Modify route context
 * - Add side effects
 * - Handle errors
 * - Transform data
 */

import type { RouteDefinition, NextFunction } from './route-types';

/**
 * Route middleware context
 */
export interface RouteMiddlewareContext {
  route: RouteDefinition;
  path: string;
  params?: Record<string, string | string[]>;
  searchParams?: Record<string, string | string[] | undefined>;
  data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

/**
 * Route middleware function
 */
export type RouteMiddleware = (
  context: RouteMiddlewareContext,
  next: NextFunction
) => Promise<void> | void;

/**
 * Route middleware manager
 */
export class RouteMiddlewareManager {
  private middleware: RouteMiddleware[] = [];
  private errorHandlers: Array<(error: Error, context: RouteMiddlewareContext) => Promise<void> | void> = [];

  /**
   * Register middleware
   */
  use(middleware: RouteMiddleware): this {
    this.middleware.push(middleware);
    return this;
  }

  /**
   * Register error handler
   */
  useError(handler: (error: Error, context: RouteMiddlewareContext) => Promise<void> | void): this {
    this.errorHandlers.push(handler);
    return this;
  }

  /**
   * Execute middleware chain
   */
  async execute(context: RouteMiddlewareContext): Promise<void> {
    let index = 0;
    const next: NextFunction = async () => {
      if (index < this.middleware.length) {
        const middleware = this.middleware[index++];
        try {
          await middleware(context, next);
        } catch (error) {
          await this.handleError(error instanceof Error ? error : new Error(String(error)), context);
        }
      }
    };
    try {
      await next();
    } catch (error) {
      await this.handleError(error instanceof Error ? error : new Error(String(error)), context);
    }
  }

  /**
   * Handle error with error handlers
   */
  private async handleError(error: Error, context: RouteMiddlewareContext): Promise<void> {
    if (this.errorHandlers.length === 0) {
      throw error; // Re-throw if no error handlers
    }
    for (const handler of this.errorHandlers) {
      try {
        await handler(error, context);
      } catch (handlerError) {
        // Log but don't throw - continue with other handlers
        console.error('[RouteMiddleware] Error handler failed:', handlerError);
      }
    }
  }

  /**
   * Clear all middleware
   */
  clear(): this {
    this.middleware = [];
    this.errorHandlers = [];
    return this;
  }
}

/**
 * Built-in middleware
 */
export const RouteMiddleware = {
  /**
   * Logging middleware
   */
  logging: (): RouteMiddleware => {
    return async (context, next) => {
      const start = Date.now();
      console.log(`[RouteMiddleware] Entering route: ${context.route.path}`);
      await next();
      const duration = Date.now() - start;
      console.log(`[RouteMiddleware] Route completed: ${context.route.path} (${duration}ms)`);
    };
  },

  /**
   * Analytics middleware
   */
  analytics: (): RouteMiddleware => {
    return async (context, next) => {
      // Track route view
      if (typeof window !== 'undefined') {
        const windowWithGtag = window as unknown as Record<string, unknown>;
        const gtag = windowWithGtag.gtag as ((...args: unknown[]) => void) | undefined;
        if (gtag) {
          gtag('event', 'page_view', {
            page_path: context.path,
            page_title: typeof context.route.metadata === 'function'
              ? 'Loading...'
              : (context.route.metadata as { title?: string }).title || context.route.path,
          });
        }
      }
      await next();
    };
  },

  /**
   * Performance monitoring middleware
   */
  performance: (): RouteMiddleware => {
    return async (context, next) => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const markName = `route-${context.route.path.replace(/\//g, '-')}`;
        performance.mark(`${markName}-start`);
        await next();
        performance.mark(`${markName}-end`);
        performance.measure(markName, `${markName}-start`, `${markName}-end`);
      } else {
        await next();
      }
    };
  },

  /**
   * Cache control middleware
   */
  cacheControl: (): RouteMiddleware => {
    return async (context, next) => {
      // Add cache headers based on route config
      if (context.route.config?.fetchCache === 'default-no-store') {
        // No caching
        context.metadata = {
          ...context.metadata,
          'Cache-Control': 'no-store',
        };
      }
      await next();
    };
  },

  /**
   * Authentication middleware
   */
  authentication: (): RouteMiddleware => {
    return async (context, next) => {
      if (context.route.protection?.requireAuth) {
        // Authentication is handled by ProtectedRoute component
        // This middleware can add additional checks
      }
      await next();
    };
  },
};

/**
 * Singleton middleware manager
 */
export const routeMiddlewareManager = new RouteMiddlewareManager();

// Register default middleware
if (process.env.NODE_ENV === 'development') {
  routeMiddlewareManager.use(RouteMiddleware.logging());
}
routeMiddlewareManager.use(RouteMiddleware.analytics());
routeMiddlewareManager.use(RouteMiddleware.performance());
