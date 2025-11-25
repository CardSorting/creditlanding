/**
 * Page Factory Utility
 *
 * Provides utilities for creating consistent page components from route definitions.
 * This ensures all pages follow the same patterns and reduces boilerplate.
 *
 * Implements factory pattern for consistent page generation.
 */

import type { Metadata } from 'next';
import type { RouteDefinition } from './route-types';
import type { RouteSegmentConfig } from '@/types/next';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { RouteErrorHandler } from './route-errors';
import type { ReactNode } from 'react';

/**
 * Helper to get metadata for a route
 * Handles both static and dynamic metadata
 */
export function getRouteMetadata(route: RouteDefinition): Metadata {
  try {
    return typeof route.metadata === 'function'
      ? route.metadata()
      : route.metadata;
  } catch (error) {
    RouteErrorHandler.log(error, route);
    // Return fallback metadata
    return {
      title: 'GALX',
      description: 'GALX Platform',
    };
  }
}

/**
 * Helper to get route config
 * Converts route config to Next.js route segment config
 */
export function getRouteConfig(route: RouteDefinition): Partial<RouteSegmentConfig> {
  const config: Partial<RouteSegmentConfig> = {};
  if (route.config?.dynamic) {
    config.dynamic = route.config.dynamic;
  }
  if (route.config?.revalidate !== undefined) {
    config.revalidate = route.config.revalidate;
  }
  if (route.config?.fetchCache) {
    config.fetchCache = route.config.fetchCache;
  }
  if (route.config?.dynamicParams !== undefined) {
    config.dynamicParams = route.config.dynamicParams;
  }
  return config;
}

/**
 * Helper to check if route requires protection
 */
export function requiresProtection(route: RouteDefinition): boolean {
  return route.protection?.requireAuth === true || !!route.protection?.requireRole;
}

/**
 * Helper to get protection requirements
 */
export function getProtection(route: RouteDefinition) {
  return route.protection || { requireAuth: false };
}

/**
 * Wrap component with protection if needed
 * Applies authentication and authorization guards
 */
export function wrapWithProtection(
  route: RouteDefinition,
  children: ReactNode
): ReactNode {
  if (!requiresProtection(route)) {
    return children;
  }
  try {
    return (
      <ProtectedRoute
        requireAuth={route.protection?.requireAuth ?? false}
        requireRole={route.protection?.requireRole}
      >
        {children}
      </ProtectedRoute>
    );
  } catch (error) {
    RouteErrorHandler.log(error, route);
    // Return children on error to prevent breaking the page
    return children;
  }
}
