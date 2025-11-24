import { Router, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { config } from '../config';

/**
 * Swagger/OpenAPI configuration
 */

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GALX API',
      version: config.api.version,
      description: 'Enterprise-grade REST API for GALX platform',
      contact: {
        name: 'GALX Support',
        email: 'support@galx.ai',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: config.api.baseUrl,
        description: 'API Server',
      },
      {
        url: `http://localhost:${config.port}`,
        description: 'Local Development Server',
      },
    ],
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Marketplace', description: 'Marketplace operations' },
      { name: 'Designs', description: 'Design management' },
      { name: 'Creators', description: 'Creator management' },
      { name: 'Knowledge Base', description: 'Knowledge base articles' },
      { name: 'Content', description: 'Static content' },
      { name: 'Gemini', description: 'AI image generation' },
      { name: 'Admin', description: 'Administrative operations' },
    ],
    components: {
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
            message: { type: 'string' },
            timestamp: { type: 'string', format: 'date-time' },
          },
          required: ['success', 'timestamp'],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            message: { type: 'string' },
            timestamp: { type: 'string', format: 'date-time' },
            details: { type: 'object' },
          },
          required: ['success', 'error', 'timestamp'],
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 20 },
            total: { type: 'number', example: 100 },
            totalPages: { type: 'number', example: 5 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false },
          },
          required: ['page', 'limit', 'total', 'totalPages'],
        },
        PaginatedResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { type: 'object' },
            },
            pagination: {
              $ref: '#/components/schemas/PaginationMeta',
            },
          },
          required: ['data', 'pagination'],
        },
      },
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from authentication endpoint',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    './src/lib/server/**/*.ts',
    './src/lib/server/**/*.js',
    './src/lib/server/routes/**/*.ts',
    './src/lib/server/domains/**/routes/**/*.ts',
  ],
};

// Generate Swagger specification
const swaggerSpec = swaggerJsdoc(swaggerOptions);

/**
 * Swagger UI options
 */
const swaggerUiOptions: swaggerUi.SwaggerUiOptions = {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'GALX API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tryItOutEnabled: true,
  },
};

/**
 * Setup Swagger documentation routes
 */
export function setupSwagger(router: Router): void {
  // Swagger JSON endpoint
  router.get('/api-docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Swagger UI endpoint
  router.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, swaggerUiOptions)
  );

  // Redirect root api-docs to Swagger UI
  router.get('/api-docs', (_req: Request, res: Response) => {
    res.redirect('/api-docs/');
  });
}

/**
 * Get Swagger specification
 */
export function getSwaggerSpec(): object {
  return swaggerSpec;
}

/**
 * Swagger decorators for route documentation
 * These can be used with JSDoc comments in route files
 */
export const swaggerDocumentation = {
  /**
   * Example JSDoc comment for a route:
   * 
   * @swagger
   * /health:
   *   get:
   *     summary: Health check
   *     description: Returns the health status of the API
   *     tags: [Health]
   *     responses:
   *       200:
   *         description: API is healthy
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiResponse'
   */
};

/**
 * Helper function to generate Swagger path documentation
 */
export function generateSwaggerPath(
  path: string,
  method: 'get' | 'post' | 'put' | 'delete' | 'patch',
  options: {
    summary: string;
    description?: string;
    tags?: string[];
    parameters?: Array<{
      name: string;
      in: 'query' | 'path' | 'header';
      required?: boolean;
      schema?: object;
      description?: string;
    }>;
    requestBody?: {
      description?: string;
      required?: boolean;
      content?: {
        'application/json'?: {
          schema?: object;
        };
      };
    };
    responses?: Record<string, {
      description: string;
      content?: {
        'application/json'?: {
          schema?: object;
        };
      };
    }>;
    security?: Array<Record<string, string[]>>;
  }
): object {
  return {
    [path]: {
      [method]: {
        summary: options.summary,
        description: options.description,
        tags: options.tags || [],
        parameters: options.parameters,
        requestBody: options.requestBody,
        responses: options.responses || {
          '200': {
            description: 'Success',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ApiResponse',
                },
              },
            },
          },
        },
        security: options.security,
      },
    },
  };
}
