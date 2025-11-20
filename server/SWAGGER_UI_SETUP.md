# Swagger UI Setup Guide

## ✅ Swagger UI Successfully Integrated

Swagger UI has been successfully added to the backend API for interactive API documentation.

## 📍 Access Points

- **Swagger UI**: `http://localhost:3000/api-docs`
- **OpenAPI JSON**: `http://localhost:3000/api-docs.json`

## 🎯 Features

### Interactive API Documentation
- ✅ Full Swagger UI interface
- ✅ Try-it-out functionality
- ✅ Request/response examples
- ✅ Authentication support (Bearer token)
- ✅ Filter and search capabilities
- ✅ Request duration display

### Customization
- ✅ Custom site title: "GAL-X API Documentation"
- ✅ Hidden topbar for cleaner interface
- ✅ Persistent authorization (saves auth tokens)
- ✅ Filter enabled for quick endpoint search

## 📝 Adding Documentation to Routes

### Method 1: JSDoc Comments (Recommended)

Add JSDoc comments with `@swagger` tags to your route files:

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
router.get('/health', HealthController.check);
```

### Method 2: Using Helper Function

Use the `generateSwaggerPath` helper function:

```typescript
import { generateSwaggerPath } from '../../../infrastructure/api-docs/swagger';

const swaggerDoc = generateSwaggerPath(
  '/api/v1/listings',
  'get',
  {
    summary: 'Get marketplace listings',
    description: 'Retrieve marketplace listings',
    tags: ['Marketplace'],
    parameters: [
      {
        name: 'status',
        in: 'query',
        schema: { type: 'string' },
        description: 'Filter by status',
      },
    ],
    responses: {
      '200': {
        description: 'Success',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ApiResponse' },
          },
        },
      },
    },
  }
);
```

## 🔐 Authentication

Swagger UI supports Bearer token authentication:

1. Click the "Authorize" button in Swagger UI
2. Enter your JWT token
3. Click "Authorize"
4. All requests will include the `Authorization: Bearer <token>` header

## 📚 Available Schemas

The following reusable schemas are available:

- `ApiResponse` - Standard success response
- `ErrorResponse` - Standard error response
- `PaginationMeta` - Pagination metadata
- `PaginatedResponse` - Paginated response wrapper

Reference them in your documentation:
```yaml
schema:
  $ref: '#/components/schemas/ApiResponse'
```

## 🎨 Customization Options

### Modify Swagger UI Appearance

Edit `server/src/infrastructure/api-docs/swagger.ts`:

```typescript
const swaggerUiOptions: swaggerUi.SwaggerUiOptions = {
  customCss: '.swagger-ui .topbar { display: none }', // Custom CSS
  customSiteTitle: 'GAL-X API Documentation', // Custom title
  customfavIcon: '/favicon.ico', // Custom favicon
  swaggerOptions: {
    persistAuthorization: true, // Save auth tokens
    displayRequestDuration: true, // Show request duration
    filter: true, // Enable filter
    tryItOutEnabled: true, // Enable try-it-out
  },
};
```

### Add More API Paths

Swagger automatically scans these directories for JSDoc comments:
- `./server/src/**/*.ts`
- `./server/src/**/*.js`
- `./server/src/routes/**/*.ts`
- `./server/src/domains/**/routes/**/*.ts`

## 📖 Example Documentation

See `server/src/infrastructure/api-docs/swagger-examples.ts` for complete examples of:
- GET endpoints with query parameters
- POST endpoints with request bodies
- Path parameters
- Authentication requirements
- Response schemas

## 🚀 Usage

1. Start the server:
   ```bash
   npm run server:dev
   ```

2. Open Swagger UI:
   ```
   http://localhost:3000/api-docs
   ```

3. Explore endpoints:
   - Browse available endpoints
   - Click "Try it out" to test endpoints
   - View request/response examples
   - Test authentication

## 🔧 Configuration

Swagger configuration is in `server/src/infrastructure/api-docs/swagger.ts`:

- **API Info**: Title, version, description
- **Servers**: API base URLs
- **Tags**: Endpoint categories
- **Schemas**: Reusable response schemas
- **Security**: Authentication schemes

## 📝 Best Practices

1. **Document all endpoints** - Add Swagger docs to every route
2. **Use tags** - Group related endpoints
3. **Provide examples** - Include request/response examples
4. **Document parameters** - Describe all query/path parameters
5. **Include error responses** - Document possible error responses
6. **Use schemas** - Reference reusable schemas

## 🎯 Next Steps

1. Add Swagger documentation to all route files
2. Create domain-specific schemas
3. Add more examples
4. Customize Swagger UI appearance
5. Add API versioning documentation

---

**Swagger UI is now fully integrated and ready to use!**

