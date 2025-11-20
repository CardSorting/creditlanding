import { Router } from 'express';
import { config } from '../config';

/**
 * Swagger/OpenAPI documentation setup
 * This is a placeholder for actual Swagger implementation
 */

export function setupSwagger(router: Router): void {
  // Swagger UI endpoint
  router.get('/api-docs', (_req, res) => {
    res.json({
      openapi: '3.0.0',
      info: {
        title: 'GAL-X API',
        version: config.api.version,
        description: 'Enterprise-grade REST API for GAL-X platform',
      },
      servers: [
        {
          url: config.api.baseUrl,
          description: 'API Server',
        },
      ],
      paths: {},
      components: {
        schemas: {},
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    });
  });

  // Swagger JSON endpoint
  router.get('/api-docs.json', (_req, res) => {
    res.json({
      openapi: '3.0.0',
      info: {
        title: 'GAL-X API',
        version: config.api.version,
      },
    });
  });
}

/**
 * Swagger decorators (for future use with decorators)
 */
export const ApiOperation = (summary: string, description?: string) => {
  return () => {};
};

export const ApiResponse = (status: number, description: string) => {
  return () => {};
};

export const ApiParam = (name: string, description?: string) => {
  return () => {};
};

export const ApiQuery = (name: string, description?: string) => {
  return () => {};
};

export const ApiBody = (schema: unknown) => {
  return () => {};
};

