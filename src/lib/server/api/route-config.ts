/**
 * Route Configuration Exports
 * Centralized route segment configs for Next.js optimization
 */

import { RouteConfigs } from './route-handler';

/**
 * API Route Configurations
 * 
 * Apply these configs to route handlers for optimal performance:
 * 
 * Example:
 * ```typescript
 * import { apiRouteConfig } from '@/lib/server/api/route-config';
 * 
 * export const config = apiRouteConfig.dynamic;
 * ```
 */

export const apiRouteConfig = {
  /**
   * Dynamic routes - Most API routes that need real-time data
   */
  dynamic: RouteConfigs.dynamic,

  /**
   * Static routes - Read-only endpoints with stable data
   */
  static: RouteConfigs.static,

  /**
   * Edge routes - Low-latency endpoints
   */
  edge: RouteConfigs.edge,

  /**
   * No cache - Real-time data that should never be cached
   */
  noCache: RouteConfigs.noCache,

  /**
   * ISR - Incremental Static Regeneration
   */
  isr: RouteConfigs.isr,
};

