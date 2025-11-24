/**
 * OpenAPI/Swagger Spec Generator for Next.js API Routes
 * 
 * This module generates OpenAPI 3.0 specifications from JSDoc comments
 * in the Express server routes and Next.js API route files.
 */

import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

/**
 * OpenAPI specification configuration
 */
const openApiOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GALX API',
      version: process.env.API_VERSION || '1.0.0',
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
        url: process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000',
        description: 'API Server',
      },
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server',
      },
    ],
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Marketplace', description: 'Marketplace operations' },
      { name: 'Drops', description: 'Drop/NFT collection management' },
      { name: 'Credits', description: 'Credit management and transactions' },
      { name: 'Designs', description: 'Design management' },
      { name: 'Creators', description: 'Creator management' },
      { name: 'Knowledge Base', description: 'Knowledge base articles' },
      { name: 'Content', description: 'Static content (stats, testimonials, FAQ)' },
      { name: 'Gemini', description: 'AI image and avatar generation' },
      { name: 'Admin', description: 'Administrative operations' },
      { name: 'Orders', description: 'Order management and processing' },
      { name: 'Checkout', description: 'Checkout session management' },
      { name: 'Addresses', description: 'Saved address management' },
      { name: 'Discounts', description: 'Discount code management' },
      { name: 'Returns', description: 'Return request management' },
      { name: 'Carts', description: 'Shopping cart operations' },
    ],
    components: {
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
            message: { type: 'string', example: 'Operation successful' },
            timestamp: { type: 'string', format: 'date-time' },
          },
          required: ['success', 'timestamp'],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'Error type' },
            message: { type: 'string', example: 'Error message' },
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
    // Scan Express server routes (still contains JSDoc comments)
    path.join(process.cwd(), 'server/src/**/routes/**/*.ts'),
    path.join(process.cwd(), 'server/src/**/*.ts'),
    // Scan Next.js API routes (if they have JSDoc comments)
    path.join(process.cwd(), 'src/app/api/**/route.ts'),
    path.join(process.cwd(), 'src/app/api/**/*.ts'),
  ],
};

/**
 * Generate OpenAPI specification
 */
export function generateOpenApiSpec(): object {
  try {
    const spec = swaggerJsdoc(openApiOptions);
    return spec;
  } catch (error) {
    console.error('Error generating OpenAPI spec:', error);
    // Return a minimal valid OpenAPI spec on error
    return {
      openapi: '3.0.0',
      info: {
        title: 'GALX API',
        version: '1.0.0',
        description: 'API documentation - generation error occurred',
      },
      paths: {},
    };
  }
}

/**
 * Get OpenAPI specification (cached for performance)
 */
let cachedSpec: object | null = null;
let specGenerationTime: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function getOpenApiSpec(forceRefresh = false): object {
  const now = Date.now();
  
  if (!forceRefresh && cachedSpec && (now - specGenerationTime) < CACHE_DURATION) {
    return cachedSpec;
  }
  
  cachedSpec = generateOpenApiSpec();
  specGenerationTime = now;
  
  return cachedSpec;
}

/**
 * Clear cached spec (useful for development)
 */
export function clearOpenApiCache(): void {
  cachedSpec = null;
  specGenerationTime = 0;
}

