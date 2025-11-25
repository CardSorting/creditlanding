/**
 * Route Factory
 *
 * Factory pattern for creating page components from route definitions.
 * Reduces boilerplate and ensures consistency across all pages.
 *
 * Usage:
 * ```tsx
 * export const { metadata, dynamic, revalidate, default: Page } =
 *   createPageFromRoute('/marketplace');
 * ```
 */

import type { Metadata } from 'next';
import type { RouteSegmentConfig } from '@/types/next';
import type { RouteDefinition } from './route-types';
import { getRouteByPath } from '@/config/routes';
import { RouteNotFoundError, RouteComponentError, RouteErrorHandler } from './route-errors';
import { protectComponent } from './route-utils';
import type { ReactNode } from 'react';

/**
 * Page component props
 */
export interface PageComponentProps {
  params?: Promise<Record<string, string | string[]>> | Record<string, string | string[]>;
  searchParams?: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
}

/**
 * Create page component from route definition
 */
export function createPageFromRoute(routePath: string) {
  const route = getRouteByPath(routePath);

  if (!route) {
    const error = new RouteNotFoundError(routePath);
    RouteErrorHandler.log(error);
    throw error;
  }

  // Dynamically import component
  let Component: React.ComponentType<any>;

  try {
    // Use dynamic import for better code splitting
    const componentModule = require(`@/components/pages/${route.component}`);
    Component = componentModule.default || componentModule[route.component];

    if (!Component) {
      throw new RouteComponentError(route, route.component);
    }
  } catch (error) {
    const routeError = error instanceof RouteComponentError
      ? error
      : new RouteComponentError(route, route.component, error as Error);
    RouteErrorHandler.log(routeError, route);
    throw routeError;
  }

  // Get metadata
  const metadata: Metadata = typeof route.metadata === 'function'
    ? route.metadata()
    : route.metadata;

  // Get route config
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

  // Create page component
  function PageComponent(props: PageComponentProps = {}) {
    const content = <Component {...props} />;
    return protectComponent(routePath, content);
  }

  // Attach exports
  return {
    metadata,
    ...config,
    default: PageComponent,
  };
}

/**
 * Create page component with error boundary
 */
export function createPageWithErrorBoundary(routePath: string) {
  const page = createPageFromRoute(routePath);

  // Wrap with error boundary
  const PageWithErrorBoundary = (props: PageComponentProps) => {
    try {
      return <page.default {...props} />;
    } catch (error) {
      RouteErrorHandler.log(error);
      // Return error UI
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-gray-600">
              {process.env.NODE_ENV === 'development'
                ? (error instanceof Error ? error.message : 'Unknown error')
                : 'Please try again later'}
            </p>
          </div>
        </div>
      );
    }
  };

  return {
    ...page,
    default: PageWithErrorBoundary,
  };
}
