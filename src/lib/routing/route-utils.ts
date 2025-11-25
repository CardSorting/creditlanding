/**
 * Route Utilities
 *
 * Helper functions for pages to use centralized route configuration.
 * Provides DRY utilities with consistent error handling.
 */

import { getRouteByPath } from '@/config/routes';
import { getRouteMetadata, getRouteConfig, wrapWithProtection } from './page-factory';
import type { RouteDefinition } from './route-types';
import { RouteNotFoundError, RouteErrorHandler } from './route-errors';
import type { ReactNode } from 'react';

/**
 * Get route definition for current page
 * Pages should call this with their route path
 *
 * @throws {RouteNotFoundError} If route is not found
 */
export function getRoute(path: string): RouteDefinition {
  const route = getRouteByPath(path);
  if (!route) {
    const error = new RouteNotFoundError(path);
    RouteErrorHandler.log(error);
    throw error;
  }
  return route;
}

/**
 * Get route metadata for export
 *
 * @throws {RouteNotFoundError} If route is not found
 */
export function getMetadataForRoute(path: string) {
  const route = getRoute(path);
  return getRouteMetadata(route);
}

/**
 * Get route config for export
 *
 * @throws {RouteNotFoundError} If route is not found
 */
export function getConfigForRoute(path: string) {
  const route = getRoute(path);
  return getRouteConfig(route);
}

/**
 * Wrap component with protection based on route
 * Automatically applies authentication/authorization guards
 *
 * @param path - Route path
 * @param component - React component to wrap
 * @returns Protected component or original component if no protection needed
 */
export function protectComponent(path: string, component: ReactNode): ReactNode {
  try {
    const route = getRouteByPath(path);
    if (!route) {
      // Route not found, but don't throw - just return component
      // This allows pages to work even if route isn't registered
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[RouteUtils] Route not found: ${path}, skipping protection`);
      }
      return component;
    }
    return wrapWithProtection(route, component);
  } catch (error) {
    RouteErrorHandler.log(error);
    // Return component on error to prevent breaking the page
    return component;
  }
}

/**
 * Check if route exists
 */
export function routeExists(path: string): boolean {
  return !!getRouteByPath(path);
}

/**
 * Get all routes (for debugging/development)
 * Note: Import routes directly from config to avoid circular dependencies
 * Usage: import { routes } from '@/config/routes'
 */
export function getAllRoutes(): RouteDefinition[] {
  // Routes should be imported directly: import { routes } from '@/config/routes'
  // This function is kept for API consistency but returns empty array
  // to avoid circular dependencies
  return [];
}
