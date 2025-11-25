/**
 * Routing System - Centralized Export
 *
 * Single entry point for all routing utilities and types.
 * Provides clean API for importing routing functionality.
 *
 * @example
 * ```ts
 * import { RouteBuilder, routeGuardManager, RouteErrorHandler } from '@/lib/routing';
 * ```
 */

// Core types
export type {
  RouteDefinition,
  RouteProtection,
  RouteConfig,
  RouteGuardResult,
  RouteGuardContext,
  RouteState,
  RouteEvent,
  RouteEventType,
} from './route-types';
export { RouteValidationError } from './route-types';

// Route builder
export { RouteBuilder, RoutePresets } from './route-builder';

// Route guards
export {
  RouteGuardManager,
  routeGuardManager,
  AuthenticationGuard,
  AuthorizationGuard,
  checkRouteAccess,
} from './route-guards';

// Route errors
export {
  RouteError,
  RouteNotFoundError,
  RouteAccessDeniedError,
  RouteComponentError,
  RouteConfigurationError,
  RouteErrorHandler,
} from './route-errors';

// Route state
export {
  routeStateManager,
  useRouteState,
} from './route-state';

// Route factory
export {
  createPageFromRoute,
  createPageWithErrorBoundary,
} from './route-factory';

// Route utilities
export {
  getRoute,
  getMetadataForRoute,
  getConfigForRoute,
  protectComponent,
  routeExists,
  getAllRoutes,
} from './route-utils';

// Route validator
export {
  RouteValidator,
} from './route-validator';

// Route saga
export {
  RouteSaga,
  RouteLifecycleSaga,
  routeLifecycleSaga,
  executeRouteTransition,
} from './route-saga';

// Route middleware
export {
  RouteMiddlewareManager,
  routeMiddlewareManager,
  RouteMiddleware,
} from './route-middleware';

// Route hooks
export {
  RouteHooksManager,
  routeHooksManager,
  RouteHooks,
} from './route-hooks';

// Route schema
export {
  RouteDefinitionSchema,
  RouteConfigSchema,
  RouteProtectionSchema,
  validateRouteDefinition,
  validateRouteDefinitions,
  TypedRouteBuilder,
} from './route-schema';

// Route orchestrator
export {
  RouteOrchestrator,
  routeOrchestrator,
  transitionRoute,
} from './route-orchestrator';

// Page factory utilities
export {
  getRouteMetadata,
  getRouteConfig,
  requiresProtection,
  getProtection,
  wrapWithProtection,
} from './page-factory';
