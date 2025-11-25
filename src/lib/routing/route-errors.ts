/**
 * Route Error Handling
 *
 * Centralized error handling for routing system.
 * Provides consistent error types and handling patterns.
 */

import type { RouteDefinition } from './route-types';
import { RouteValidationError } from './route-types';

/**
 * Base route error class
 */
export class RouteError extends Error {
  constructor(
    message: string,
    public route?: RouteDefinition,
    public code?: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'RouteError';
  }
}

/**
 * Route not found error
 */
export class RouteNotFoundError extends RouteError {
  constructor(path: string) {
    super(`Route not found: ${path}`, undefined, 'ROUTE_NOT_FOUND', 404);
    this.name = 'RouteNotFoundError';
  }
}

/**
 * Route access denied error
 */
export class RouteAccessDeniedError extends RouteError {
  constructor(
    route: RouteDefinition,
    reason: string = 'Access denied'
  ) {
    super(reason, route, 'ROUTE_ACCESS_DENIED', 403);
    this.name = 'RouteAccessDeniedError';
  }
}

/**
 * Route component error
 */
export class RouteComponentError extends RouteError {
  constructor(
    route: RouteDefinition,
    componentName: string,
    originalError?: Error
  ) {
    super(
      `Failed to load component '${componentName}' for route ${route.path}: ${originalError?.message || 'Unknown error'}`,
      route,
      'ROUTE_COMPONENT_ERROR',
      500
    );
    this.name = 'RouteComponentError';
    this.cause = originalError;
  }
}

/**
 * Route configuration error
 */
export class RouteConfigurationError extends RouteError {
  constructor(
    route: RouteDefinition,
    message: string,
    _field?: string
  ) {
    super(
      `Route configuration error for ${route.path}: ${message}`,
      route,
      'ROUTE_CONFIGURATION_ERROR',
      500
    );
    this.name = 'RouteConfigurationError';
  }
}

/**
 * Error handler for routes
 */
export class RouteErrorHandler {
  /**
   * Handle route error and return user-friendly message
   */
  static handle(error: unknown, _route?: RouteDefinition): {
    message: string;
    code: string;
    statusCode: number;
    shouldLog: boolean;
  } {
    // Known route errors
    if (error instanceof RouteError) {
      return {
        message: error.message,
        code: error.code || 'ROUTE_ERROR',
        statusCode: error.statusCode,
        shouldLog: error.statusCode >= 500,
      };
    }

    // Validation errors
    if (error instanceof RouteValidationError) {
      return {
        message: error.message,
        code: 'ROUTE_VALIDATION_ERROR',
        statusCode: 400,
        shouldLog: false,
      };
    }

    // Generic errors
    if (error instanceof Error) {
      return {
        message: process.env.NODE_ENV === 'development'
          ? error.message
          : 'An error occurred while loading the page',
        code: 'UNKNOWN_ERROR',
        statusCode: 500,
        shouldLog: true,
      };
    }

    // Unknown errors
    return {
      message: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
      shouldLog: true,
    };
  }

  /**
   * Log route error
   */
  static log(error: unknown, route?: RouteDefinition): void {
    const handled = this.handle(error, route);
    if (handled.shouldLog) {
      console.error('[RouteError]', {
        message: handled.message,
        code: handled.code,
        statusCode: handled.statusCode,
        route: route?.path,
        error: error instanceof Error ? error.stack : error,
      });
    }
    // route is used above in route?.path
  }
}
