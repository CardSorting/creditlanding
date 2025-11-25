/**
 * Route Validator
 *
 * Validates route definitions for correctness and completeness.
 * Ensures routes are properly configured before runtime.
 */

import type { RouteDefinition } from './route-types';
import { RouteValidationError } from './route-types';

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: RouteValidationError[];
}

/**
 * Route validator
 */
export class RouteValidator {
  /**
   * Validate a single route
   */
  static validate(route: RouteDefinition): ValidationResult {
    const errors: RouteValidationError[] = [];

    // Check required fields
    if (!route.path) {
      errors.push(new RouteValidationError(route, 'Path is required', 'path'));
    }

    if (!route.component) {
      errors.push(new RouteValidationError(route, 'Component is required', 'component'));
    }

    if (!route.metadata) {
      errors.push(new RouteValidationError(route, 'Metadata is required', 'metadata'));
    }

    // Validate path format
    if (route.path && !route.path.startsWith('/')) {
      errors.push(new RouteValidationError(route, 'Path must start with /', 'path'));
    }

    // Validate component name format
    if (route.component && !/^[A-Z][a-zA-Z0-9]*$/.test(route.component)) {
      errors.push(
        new RouteValidationError(
          route,
          'Component name must be PascalCase',
          'component'
        )
      );
    }

    // Validate protection configuration
    if (route.protection) {
      if (route.protection.requireRole && !route.protection.requireAuth) {
        errors.push(
          new RouteValidationError(
            route,
            'requireAuth must be true when requireRole is set',
            'protection'
          )
        );
      }
    }

    // Validate route config
    if (route.config) {
      if (route.config.dynamic === 'force-static' && route.config.revalidate !== false && route.config.revalidate !== undefined) {
        errors.push(
          new RouteValidationError(
            route,
            'force-static routes should have revalidate: false',
            'config'
          )
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate multiple routes
   */
  static validateAll(routes: RouteDefinition[]): ValidationResult {
    const errors: RouteValidationError[] = [];
    const paths = new Set<string>();

    for (const route of routes) {
      const result = this.validate(route);
      errors.push(...result.errors);

      // Check for duplicate paths
      if (route.path && paths.has(route.path)) {
        errors.push(
          new RouteValidationError(route, `Duplicate path: ${route.path}`, 'path')
        );
      }

      paths.add(route.path);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Assert route is valid (throws on invalid)
   */
  static assertValid(route: RouteDefinition): void {
    const result = this.validate(route);
    if (!result.valid) {
      throw result.errors[0];
    }
  }
}
