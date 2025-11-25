/**
 * Route Guards System (Saga-like Pattern)
 *
 * Centralized route guard system that handles:
 * - Authentication checks
 * - Authorization (role-based access)
 * - Route access validation
 * - Redirect handling
 *
 * Implements Saga-like pattern for side effects and route protection.
 */

import type { RouteDefinition, RouteProtection, RouteGuardResult, RouteGuardContext } from './route-types';

/**
 * Base route guard interface
 */
export interface RouteGuard {
  /**
   * Check if route access is allowed
   */
  check(context: RouteGuardContext): RouteGuardResult | Promise<RouteGuardResult>;

  /**
   * Guard name for logging/debugging
   */
  name: string;
}

/**
 * Authentication guard
 * Checks if user is authenticated when required
 */
export class AuthenticationGuard implements RouteGuard {
  name = 'AuthenticationGuard';

  async check(context: RouteGuardContext): Promise<RouteGuardResult> {
    const { route, isAuthenticated, currentPath } = context;

    if (!route.protection?.requireAuth) {
      return { allowed: true };
    }

    if (!isAuthenticated) {
      return {
        allowed: false,
        redirect: `/sign-in?redirect=${encodeURIComponent(currentPath)}`,
        reason: 'Authentication required',
      };
    }

    return { allowed: true };
  }
}

/**
 * Authorization guard (role-based)
 * Checks if user has required role
 */
export class AuthorizationGuard implements RouteGuard {
  name = 'AuthorizationGuard';

  async check(context: RouteGuardContext): Promise<RouteGuardResult> {
    const { route, userRole, currentPath } = context;

    if (!route.protection?.requireRole) {
      return { allowed: true };
    }

    const requiredRole = route.protection.requireRole;

    if (userRole !== requiredRole) {
      return {
        allowed: false,
        redirect: '/',
        reason: `Role '${requiredRole}' required`,
      };
    }

    return { allowed: true };
  }
}

/**
 * Route guard manager
 * Orchestrates multiple guards (Saga-like pattern)
 */
export class RouteGuardManager {
  private guards: RouteGuard[] = [];

  constructor() {
    // Register default guards
    this.guards.push(new AuthenticationGuard());
    this.guards.push(new AuthorizationGuard());
  }

  /**
   * Register a custom guard
   */
  register(guard: RouteGuard): this {
    this.guards.push(guard);
    return this;
  }

  /**
   * Check route access using all registered guards
   * Returns first failure or success if all pass
   */
  async checkAccess(context: RouteGuardContext): Promise<RouteGuardResult> {
    for (const guard of this.guards) {
      const result = await guard.check(context);
      if (!result.allowed) {
        // Log guard failure for debugging
        if (process.env.NODE_ENV === 'development') {
          console.log(`[RouteGuard] ${guard.name} blocked access:`, result.reason);
        }
        return result;
      }
    }

    return { allowed: true };
  }

  /**
   * Check if route requires protection
   */
  requiresProtection(route: RouteDefinition): boolean {
    return route.protection?.requireAuth === true || !!route.protection?.requireRole;
  }
}

/**
 * Singleton instance of route guard manager
 */
export const routeGuardManager = new RouteGuardManager();

/**
 * Helper to check route access
 */
export async function checkRouteAccess(
  route: RouteDefinition,
  context: Omit<RouteGuardContext, 'route'>
): Promise<RouteGuardResult> {
  return routeGuardManager.checkAccess({
    ...context,
    route,
  });
}
