/**
 * Route Orchestrator
 *
 * Central coordinator that orchestrates all routing subsystems:
 * - Saga pattern for lifecycle management
 * - Middleware for request processing
 * - Hooks for extensibility
 * - Guards for access control
 * - State management for tracking
 *
 * Single entry point for all route operations.
 */

import type { RouteDefinition } from './route-types';
import { executeRouteTransition } from './route-saga';
import { routeMiddlewareManager } from './route-middleware';
import { routeHooksManager } from './route-hooks';
import { checkRouteAccess } from './route-guards';
import { routeStateManager } from './route-state';
import { RouteErrorHandler } from './route-errors';
import { RouteEventType } from './route-types';

/**
 * Route orchestration context
 */
export interface RouteOrchestrationContext {
  route: RouteDefinition;
  previousRoute?: RouteDefinition | null;
  path: string;
  params?: Record<string, string | string[]>;
  searchParams?: Record<string, string | string[] | undefined>;
  authContext?: {
    isAuthenticated: boolean;
    userRole?: 'admin' | 'creator' | 'user';
  };
  data?: Record<string, unknown>;
}

/**
 * Route orchestration result
 */
export interface RouteOrchestrationResult {
  success: boolean;
  route: RouteDefinition;
  error?: Error;
  redirected?: boolean;
  redirectPath?: string;
}

/**
 * Route Orchestrator
 *
 * Coordinates all routing subsystems for seamless route transitions
 */
export class RouteOrchestrator {
  /**
   * Execute complete route transition
   *
   * This method orchestrates:
   * 1. Route validation
   * 2. Guard checks
   * 3. Before hooks
   * 4. Middleware execution
   * 5. Saga execution
   * 6. State updates
   * 7. After hooks
   */
  async transition(context: RouteOrchestrationContext): Promise<RouteOrchestrationResult> {
    try {
      // 1. Validate route
      if (!context.route) {
        throw new Error('Route is required');
      }

      // 2. Check guards
      if (context.authContext) {
        const guardResult = await checkRouteAccess(context.route, {
          isAuthenticated: context.authContext.isAuthenticated,
          userRole: context.authContext.userRole,
          currentPath: context.path,
        });

        if (!guardResult.allowed) {
          return {
            success: false,
            route: context.route,
            redirected: true,
            redirectPath: guardResult.redirect,
          };
        }
      }

      // 3. Execute before hooks
      await routeHooksManager.execute(RouteEventType.ROUTE_ENTER, {
        route: context.route,
        previousRoute: context.previousRoute || null,
        event: {
          type: RouteEventType.ROUTE_ENTER,
          route: context.route,
          timestamp: Date.now(),
        },
        data: context.data,
      });

      // 4. Execute middleware
      await routeMiddlewareManager.execute({
        route: context.route,
        path: context.path,
        params: context.params,
        searchParams: context.searchParams,
        data: context.data,
      });

      // 5. Execute saga
      await executeRouteTransition(
        context.route,
        context.previousRoute || null,
        context.data
      );

      // 6. Execute after hooks
      await routeHooksManager.execute(RouteEventType.ROUTE_LOADED, {
        route: context.route,
        previousRoute: context.previousRoute || null,
        event: {
          type: RouteEventType.ROUTE_LOADED,
          route: context.route,
          timestamp: Date.now(),
        },
        data: context.data,
      });

      return {
        success: true,
        route: context.route,
      };
    } catch (error) {
      const routeError = error instanceof Error ? error : new Error(String(error));
      RouteErrorHandler.log(routeError, context.route);

      // Execute error hooks
      await routeHooksManager.execute(RouteEventType.ROUTE_ERROR, {
        route: context.route,
        previousRoute: context.previousRoute || null,
        event: {
          type: RouteEventType.ROUTE_ERROR,
          route: context.route,
          timestamp: Date.now(),
          payload: { error: routeError.message },
        },
      });

      return {
        success: false,
        route: context.route,
        error: routeError,
      };
    }
  }

  /**
   * Get current route state
   */
  getState() {
    return routeStateManager.getState();
  }

  /**
   * Reset orchestrator state
   */
  reset(): void {
    routeStateManager.reset();
    routeHooksManager.clearExecuted();
  }
}

/**
 * Singleton route orchestrator
 */
export const routeOrchestrator = new RouteOrchestrator();

/**
 * Convenience function for route transition
 */
export async function transitionRoute(
  route: RouteDefinition,
  options?: {
    path?: string;
    params?: Record<string, string | string[]>;
    searchParams?: Record<string, string | string[] | undefined>;
    authContext?: {
      isAuthenticated: boolean;
      userRole?: 'admin' | 'creator' | 'user';
    };
    data?: Record<string, unknown>;
  }
): Promise<RouteOrchestrationResult> {
  const currentState = routeStateManager.getState();

  return routeOrchestrator.transition({
    route,
    previousRoute: currentState.currentRoute,
    path: options?.path || route.path,
    params: options?.params,
    searchParams: options?.searchParams,
    authContext: options?.authContext,
    data: options?.data,
  });
}
