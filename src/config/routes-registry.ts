/**
 * Routes Registry
 *
 * Centralized registry for all routes with enhanced functionality.
 * Provides single source of truth with validation and type safety.
 *
 * @example
 * ```ts
 * import { ROUTE_PATHS, getRoute, validateRoutes } from '@/config/routes-registry';
 *
 * const route = getRoute(ROUTE_PATHS.MARKETPLACE);
 * validateRoutes(); // Validates all routes at startup
 * ```
 */

import {
  routes,
  getRouteByPath,
  getAllRoutes,
  getPublicRoutes,
  getProtectedRoutes,
  getAdminRoutes,
} from './routes';
import { RouteValidator } from '@/lib/routing/route-validator';
import { RouteErrorHandler } from '@/lib/routing/route-errors';
import type { RouteDefinition } from '@/lib/routing/route-types';

/**
 * Route path constants
 * Use these constants instead of hardcoded strings throughout the app
 * Provides type safety and autocomplete
 */
export const ROUTE_PATHS = {
  // Public
  HOME: '/',
  HOME_ALT: '/home',
  CARDLUXE: '/cardluxe',

  // Auth
  SIGN_IN: '/sign-in',
  SIGN_UP: '/sign-up',

  // Public Legal/Support
  PRIVACY: '/privacy',
  TERMS: '/terms',
  SUPPORT: '/support',
  SUPPORT_ARTICLE: (id: string) => `/support/article/${id}`,

  // Marketplace
  MARKETPLACE: '/marketplace',
  AVATAR_MARKETPLACE: '/avatarmarketplace',
  DROPS_MARKETPLACE: '/drops/marketplace',

  // Designer/Creator
  DESIGNER: '/designer',
  AVATAR_FORGE_CREATE: '/avatarforge/create',
  GALLERY: '/gallery',
  GALLERY_AVATAR: (id: string) => `/gallery/avatar/${id}`,

  // Drops
  DROPS: '/drops',
  DROPS_CREATE: '/drops/create',
  DROPS_COLLECTION: '/drops/collection',
  DROPS_COLLECTION_TOKEN: (tokenId: string) => `/drops/collection/${tokenId}`,
  DROPS_SELLER: (sellerId: string) => `/drops/seller/${sellerId}`,

  // Seller
  SELLER: '/seller',

  // Cart & Checkout
  CART: '/cart',
  CHECKOUT: '/checkout',

  // Credits
  CREDITS: '/credits',

  // Orders
  ORDERS: '/orders',
  ORDER_TRACKING: (orderId: string) => `/orders/${orderId}/tracking`,
  ORDER_CONFIRMATION: (orderId: string) => `/orders/${orderId}/confirmation`,
  ORDER_DECAL: (setId: string) => `/order/${setId}`,

  // Admin
  ADMIN: '/admin',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_DETAIL: (orderId: string) => `/admin/orders/${orderId}`,
  ADMIN_USERS: '/admin/users',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_REPORTS: '/admin/reports',

  // API Docs
  API_DOCS: '/api-docs',
} as const;

/**
 * Get route definition by path
 *
 * @throws {RouteNotFoundError} If route is not found
 */
export function getRoute(path: string): RouteDefinition {
  const route = getRouteByPath(path);
  if (!route) {
    const { RouteNotFoundError } = require('@/lib/routing/route-errors');
    const error = new RouteNotFoundError(path);
    RouteErrorHandler.log(error);
    throw error;
  }
  return route;
}

/**
 * Validate all routes
 * Should be called at application startup
 */
export function validateRoutes(): boolean {
  const result = RouteValidator.validateAll(routes);
  if (!result.valid) {
    console.error('[RoutesRegistry] Route validation failed:');
    result.errors.forEach((error) => {
      RouteErrorHandler.log(error);
    });
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Route validation failed. Check logs for details.');
    }
  }
  return result.valid;
}

/**
 * Get route by component name
 */
export function getRouteByComponent(componentName: string): RouteDefinition | undefined {
  return routes.find((route) => route.component === componentName);
}

/**
 * Get routes by protection level
 */
export function getRoutesByProtection(requireAuth: boolean): RouteDefinition[] {
  return routes.filter((route) => route.protection?.requireAuth === requireAuth);
}

/**
 * Get routes by role requirement
 */
export function getRoutesByRole(role: 'admin' | 'creator'): RouteDefinition[] {
  return routes.filter((route) => route.protection?.requireRole === role);
}

/**
 * Check if path is a valid route
 */
export function isValidRoute(path: string): boolean {
  return !!getRouteByPath(path);
}

/**
 * Export all routes and utilities
 */
export {
  routes,
  getAllRoutes,
  getPublicRoutes,
  getProtectedRoutes,
  getAdminRoutes,
  getRouteByPath,
};

// Validate routes in development
if (process.env.NODE_ENV === 'development' && typeof window === 'undefined') {
  validateRoutes();
}
