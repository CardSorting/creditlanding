/**
 * Route Schema Validation
 *
 * Zod-based schema validation for route definitions.
 * Ensures type safety and runtime validation.
 */

import { z } from 'zod';
import type { RouteDefinition } from './route-types';

/**
 * Route segment config schema
 */
export const RouteConfigSchema = z.object({
  dynamic: z.enum(['auto', 'force-dynamic', 'error', 'force-static']).optional(),
  revalidate: z.union([z.number(), z.literal(false)]).optional(),
  fetchCache: z.enum([
    'auto',
    'default-cache',
    'only-cache',
    'force-cache',
    'default-no-store',
    'only-no-store',
    'force-no-store',
  ]).optional(),
  dynamicParams: z.boolean().optional(),
}).strict();

/**
 * Route protection schema
 */
export const RouteProtectionSchema = z.object({
  requireAuth: z.boolean().optional(),
  requireRole: z.enum(['admin', 'creator']).optional(),
}).strict().refine(
  (data) => {
    // If requireRole is set, requireAuth must be true
    if (data.requireRole && !data.requireAuth) {
      return false;
    }
    return true;
  },
  {
    message: 'requireAuth must be true when requireRole is set',
  }
);

/**
 * Metadata schema (simplified - Next.js Metadata is complex)
 */
export const MetadataSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  robots: z.object({
    index: z.boolean().optional(),
    follow: z.boolean().optional(),
  }).optional(),
}).passthrough(); // Allow additional metadata fields

/**
 * Route definition schema
 */
export const RouteDefinitionSchema = z.object({
  path: z.string().regex(/^\//, 'Path must start with /'),
  component: z.string().regex(/^[A-Z][a-zA-Z0-9]*$/, 'Component must be PascalCase'),
  metadata: z.union([
    MetadataSchema,
    z.function().returns(z.union([MetadataSchema, z.promise(MetadataSchema)])),
  ]),
  config: RouteConfigSchema.optional(),
  protection: RouteProtectionSchema.optional(),
  client: z.boolean().optional(),
  props: z.record(z.unknown()).optional(),
}).strict();

/**
 * Validate route definition
 */
export function validateRouteDefinition(route: unknown): {
  success: boolean;
  data?: RouteDefinition;
  error?: z.ZodError;
} {
  const result = RouteDefinitionSchema.safeParse(route);

  if (result.success) {
    return {
      success: true,
      data: result.data as RouteDefinition,
    };
  }

  return {
    success: false,
    error: result.error,
  };
}

/**
 * Validate multiple route definitions
 */
export function validateRouteDefinitions(routes: unknown[]): {
  success: boolean;
  validRoutes: RouteDefinition[];
  errors: Array<{ index: number; error: z.ZodError }>;
} {
  const validRoutes: RouteDefinition[] = [];
  const errors: Array<{ index: number; error: z.ZodError }> = [];

  routes.forEach((route, index) => {
    const result = validateRouteDefinition(route);
    if (result.success && result.data) {
      validRoutes.push(result.data);
    } else if (result.error) {
      errors.push({ index, error: result.error });
    }
  });

  return {
    success: errors.length === 0,
    validRoutes,
    errors,
  };
}

/**
 * Type-safe route builder using schema
 */
export class TypedRouteBuilder {
  private route: Partial<RouteDefinition> = {};

  path(path: string): this {
    if (!path.startsWith('/')) {
      throw new Error('Path must start with /');
    }
    this.route.path = path;
    return this;
  }

  component(name: string): this {
    if (!/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
      throw new Error('Component name must be PascalCase');
    }
    this.route.component = name;
    return this;
  }

  metadata(meta: RouteDefinition['metadata']): this {
    this.route.metadata = meta;
    return this;
  }

  config(config: RouteDefinition['config']): this {
    const result = RouteConfigSchema.safeParse(config);
    if (!result.success) {
      throw new Error(`Invalid route config: ${result.error.message}`);
    }
    this.route.config = result.data;
    return this;
  }

  protection(protection: RouteDefinition['protection']): this {
    const result = RouteProtectionSchema.safeParse(protection);
    if (!result.success) {
      throw new Error(`Invalid route protection: ${result.error.message}`);
    }
    this.route.protection = result.data;
    return this;
  }

  client(isClient: boolean = true): this {
    this.route.client = isClient;
    return this;
  }

  build(): RouteDefinition {
    const result = RouteDefinitionSchema.safeParse(this.route);
    if (!result.success) {
      throw new Error(`Invalid route definition: ${result.error.message}`);
    }
    return result.data as RouteDefinition;
  }
}
