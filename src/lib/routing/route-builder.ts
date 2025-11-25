/**
 * Route Builder Pattern
 *
 * Fluent API for building route definitions with type safety and validation.
 * Implements Builder pattern for better maintainability and DRY principles.
 *
 * Usage:
 * ```ts
 * const route = RouteBuilder.create('/marketplace')
 *   .component('Marketplace')
 *   .metadata(pageMetadata.marketplace)
 *   .dynamic('force-dynamic')
 *   .revalidate(300)
 *   .requireAuth()
 *   .build();
 * ```
 */

import type { Metadata } from 'next';
import type { RouteSegmentConfig } from '@/types/next';
import type { RouteDefinition, RouteProtection, RouteConfig } from '@/config/routes';

/**
 * Route Builder class implementing fluent API
 */
export class RouteBuilder {
  private path: string;
  private component?: string;
  private metadata?: Metadata | (() => Metadata | Promise<Metadata>);
  private config: Partial<RouteConfig> = {};
  private protection: Partial<RouteProtection> = {};
  private client: boolean = false;
  private props?: Record<string, unknown>;

  private constructor(path: string) {
    this.path = path;
  }

  /**
   * Create a new route builder instance
   */
  static create(path: string): RouteBuilder {
    return new RouteBuilder(path);
  }

  /**
   * Set the component name
   */
  component(name: string): this {
    this.component = name;
    return this;
  }

  /**
   * Set metadata (static or function)
   */
  metadata(meta: Metadata | (() => Metadata | Promise<Metadata>)): this {
    this.metadata = meta;
    return this;
  }

  /**
   * Set dynamic rendering mode
   */
  dynamic(mode: RouteSegmentConfig['dynamic']): this {
    this.config.dynamic = mode;
    return this;
  }

  /**
   * Set revalidation time
   */
  revalidate(seconds: number | false): this {
    this.config.revalidate = seconds;
    return this;
  }

  /**
   * Set fetch cache mode
   */
  fetchCache(mode: RouteSegmentConfig['fetchCache']): this {
    this.config.fetchCache = mode;
    return this;
  }

  /**
   * Enable dynamic params
   */
  dynamicParams(enabled: boolean = true): this {
    this.config.dynamicParams = enabled;
    return this;
  }

  /**
   * Set route segment config directly
   */
  routeConfig(config: Partial<RouteConfig>): this {
    this.config = { ...this.config, ...config };
    return this;
  }

  /**
   * Require authentication
   */
  requireAuth(required: boolean = true): this {
    this.protection.requireAuth = required;
    return this;
  }

  /**
   * Require specific role
   */
  requireRole(role: 'admin' | 'creator'): this {
    this.protection.requireRole = role;
    return this;
  }

  /**
   * Set protection requirements
   */
  protect(protection: RouteProtection): this {
    this.protection = { ...this.protection, ...protection };
    return this;
  }

  /**
   * Mark as client component
   */
  clientComponent(isClient: boolean = true): this {
    this.client = isClient;
    return this;
  }

  /**
   * Set additional props
   */
  withProps(props: Record<string, unknown>): this {
    this.props = { ...this.props, ...props };
    return this;
  }

  /**
   * Build the route definition
   */
  build(): RouteDefinition {
    if (!this.component) {
      throw new Error(`Route ${this.path} must have a component`);
    }
    if (!this.metadata) {
      throw new Error(`Route ${this.path} must have metadata`);
    }

    return {
      path: this.path,
      component: this.component,
      metadata: this.metadata,
      config: Object.keys(this.config).length > 0 ? this.config : undefined,
      protection: Object.keys(this.protection).length > 0 ? this.protection : undefined,
      client: this.client || undefined,
      props: this.props,
    };
  }
}

/**
 * Preset configurations for common route patterns
 */
export const RoutePresets = {
  /**
   * Public static route
   */
  publicStatic: (path: string, component: string, metadata: Metadata) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata(metadata)
      .dynamic('force-static')
      .revalidate(false)
      .build(),

  /**
   * Public dynamic route
   */
  publicDynamic: (path: string, component: string, metadata: Metadata, revalidate: number = 3600) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata(metadata)
      .dynamic('force-dynamic')
      .revalidate(revalidate)
      .build(),

  /**
   * Protected route (requires auth)
   */
  protected: (path: string, component: string, metadata: Metadata, config?: Partial<RouteConfig>) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata(metadata)
      .routeConfig({ dynamic: 'force-dynamic', revalidate: 0, fetchCache: 'default-no-store', ...config })
      .requireAuth()
      .build(),

  /**
   * Admin route (requires admin role)
   */
  admin: (path: string, component: string, metadata: Metadata, config?: Partial<RouteConfig>) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata({
        ...metadata,
        robots: { index: false, follow: false },
      })
      .routeConfig({ dynamic: 'force-dynamic', revalidate: 0, fetchCache: 'default-no-store', ...config })
      .requireAuth()
      .requireRole('admin')
      .build(),

  /**
   * Client component route
   */
  client: (path: string, component: string, metadata: Metadata, protection?: RouteProtection, config?: Partial<RouteConfig>) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata(metadata)
      .routeConfig(config)
      .clientComponent()
      .protect(protection || {})
      .build(),

  /**
   * Dynamic route with params
   */
  dynamic: (path: string, component: string, metadata: Metadata, protection?: RouteProtection, config?: Partial<RouteConfig>) =>
    RouteBuilder.create(path)
      .component(component)
      .metadata(metadata)
      .routeConfig({ dynamicParams: true, ...config })
      .protect(protection || {})
      .build(),
};
