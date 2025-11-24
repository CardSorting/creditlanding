# API Documentation Setup Guide

## Overview

This document describes the OpenAPI/Swagger documentation setup for the Next.js API routes.

## Access Points

- **Swagger UI**: `http://localhost:3000/api-docs`
- **OpenAPI JSON**: `http://localhost:3000/api/api-docs.json`

## Architecture

### Components

1. **OpenAPI Spec Generator** (`src/lib/api/openapi/generator.ts`)
   - Generates OpenAPI 3.0 specification from JSDoc comments
   - Scans both Express server routes and Next.js API routes
   - Provides caching for performance

2. **JSON Endpoint** (`src/app/api/api-docs.json/route.ts`)
   - Serves the OpenAPI specification as JSON
   - Accessible at `/api/api-docs.json`
   - Cached for 5 minutes

3. **Swagger UI Page** (`src/app/api-docs/page.tsx`)
   - Client-side React component
   - Displays interactive API documentation
   - Supports "Try it out" functionality

## How It Works

### 1. Spec Generation

The OpenAPI spec is generated using `swagger-jsdoc`, which scans:
- Express server route files (still contain JSDoc comments)
- Next.js API route files (if they contain JSDoc comments)

### 2. JSDoc Comments Format

Routes in the Express server already have `@swagger` JSDoc comments:

```typescript
/**
 * @swagger
 * /api/v1/health:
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
```

### 3. Adding Documentation to Next.js Routes

To add documentation to Next.js routes, add JSDoc comments with `@swagger` tags:

```typescript
/**
 * @swagger
 * /api/v1/my-route:
 *   get:
 *     summary: My route summary
 *     description: Detailed description
 *     tags: [MyTag]
 *     responses:
 *       200:
 *         description: Success
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  // Route implementation
});
```

## Features

### Swagger UI Features

- ✅ Interactive API documentation
- ✅ "Try it out" functionality
- ✅ Authentication support (Bearer token)
- ✅ Request/response examples
- ✅ Filter and search capabilities
- ✅ Request duration display
- ✅ Persistent authorization (saves auth tokens)

### Customization

- Dark theme styling
- Hidden Swagger topbar
- Custom site styling
- Responsive design

## Installation

Dependencies are installed via npm:

```bash
npm install swagger-jsdoc swagger-ui-react
```

Already included in `package.json`:
- `swagger-jsdoc` - Generates OpenAPI spec from JSDoc
- `swagger-ui-react` - React component for Swagger UI

## Development

### Regenerating the Spec

The spec is automatically regenerated on each request to `/api/api-docs.json` (with 5-minute caching).

To force a refresh:
1. Clear the cache by restarting the server
2. Or implement a cache-busting parameter

### Adding New Routes

1. Add JSDoc comments with `@swagger` tags to your route file
2. The spec will automatically include them on the next generation
3. Refresh the Swagger UI to see the new endpoints

## Production Considerations

### Performance

- Spec is cached for 5 minutes
- Swagger UI loads only on the client side
- No SSR overhead for the documentation page

### Security

- Swagger UI is publicly accessible
- Consider adding authentication in production if needed
- The JSON spec endpoint is also public

### Customization

To customize the Swagger UI appearance, edit the styles in `src/app/api-docs/page.tsx`.

## Troubleshooting

### Spec Not Updating

1. Clear the cache by restarting the server
2. Check that JSDoc comments are properly formatted
3. Verify file paths in `generator.ts` are correct

### Swagger UI Not Loading

1. Check browser console for errors
2. Verify `swagger-ui-react` is installed
3. Check that `/api/api-docs.json` returns valid JSON

### Missing Routes

1. Verify JSDoc comments include `@swagger` tags
2. Check file paths in the `apis` array in `generator.ts`
3. Ensure file extensions match (`.ts` or `.js`)

## Next Steps

1. ✅ Basic setup complete
2. 🔄 Add more detailed documentation to Next.js routes
3. 🔄 Consider adding examples for all endpoints
4. 🔄 Add request/response schemas
5. 🔄 Generate client SDKs from the spec (optional)

## Example: Complete Route Documentation

```typescript
/**
 * @swagger
 * /api/v1/designs:
 *   get:
 *     summary: Get designs
 *     description: Retrieve designs with optional filters
 *     tags: [Designs]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *     responses:
 *       200:
 *         description: List of designs
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  // Implementation
});
```

## Resources

- [OpenAPI Specification](https://swagger.io/specification/)
- [Swagger JSDoc](https://github.com/Surnet/swagger-jsdoc)
- [Swagger UI React](https://github.com/swagger-api/swagger-ui/tree/master)

