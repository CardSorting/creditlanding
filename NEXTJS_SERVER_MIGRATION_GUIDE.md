# Next.js Server Migration Guide

## Overview

This document outlines the migration of the Express.js server to Next.js API routes following world-class Next.js conventions and best practices.

## Migration Status

### ✅ Completed

1. **Foundation & Infrastructure**
   - ✅ Created Next.js API route structure (`/app/api/v1`)
   - ✅ Migrated shared utilities (response helpers, error handling, validation)
   - ✅ Created authentication utilities for Next.js API routes
   - ✅ Created database utilities (Prisma client wrapper)
   - ✅ Migrated health check routes

2. **API Routes Migrated**
   - ✅ `/api/v1` - API information endpoint
   - ✅ `/api/v1/health` - Health check endpoint
   - ✅ `/api/v1/health/ready` - Readiness probe
   - ✅ `/api/v1/marketplace/listings` - GET & POST
   - ✅ `/api/v1/marketplace/listings/[listingId]/purchase` - POST

### 🚧 In Progress

- Marketplace domain routes (partial)

### 📋 Pending

- Drops domain routes
- Credits domain routes
- Designs domain routes
- Creators domain routes
- Gemini domain routes
- Admin domain routes
- Content domain routes
- Knowledge-base domain routes
- Orders domain routes

## Architecture

### Directory Structure

```
src/
├── app/
│   └── api/
│       └── v1/
│           ├── route.ts                    # API info endpoint
│           ├── health/
│           │   ├── route.ts               # Health check
│           │   └── ready/
│           │       └── route.ts           # Readiness probe
│           ├── marketplace/
│           │   └── listings/
│           │       ├── route.ts           # GET & POST listings
│           │       └── [listingId]/
│           │           └── purchase/
│           │               └── route.ts   # Purchase listing
│           └── ...                        # Other domains
├── lib/
│   ├── api/
│   │   ├── auth.ts                        # Authentication utilities
│   │   ├── error-handler.ts               # Error handling
│   │   ├── response.ts                    # Response helpers
│   │   └── validator.ts                   # Validation utilities
│   ├── db/
│   │   └── prisma.ts                      # Prisma client wrapper
│   └── stack-server.ts                    # Stack Auth server instance
└── services/
    └── health.ts                           # Health service
```

## Key Patterns

### 1. Route Handlers

Next.js App Router uses route handlers that export HTTP method functions:

```typescript
// app/api/v1/example/route.ts
import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';

export const GET = withErrorHandler(async (request: NextRequest) => {
  // Handler logic
  return ApiResponseHelper.success(data, 'Success message');
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  // Handler logic
  return ApiResponseHelper.created(data, 'Created message');
});
```

### 2. Dynamic Routes

For dynamic routes, use the `params` prop:

```typescript
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  // Use id
});
```

### 3. Authentication

Use the auth utilities:

```typescript
import { requireAuth, getAuthenticatedUser } from '@/lib/api/auth';

// Require authentication (throws if not authenticated)
const user = await requireAuth(request);

// Optional authentication
const user = await getAuthenticatedUser(request);
if (user) {
  // User is authenticated
}
```

### 4. Validation

Use Zod schemas for validation:

```typescript
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

const validatedData = validateRequest(body, schema);
```

### 5. Error Handling

All routes should use `withErrorHandler`:

```typescript
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError, NotFoundError } from '@/lib/api/error-handler';

export const GET = withErrorHandler(async (request: NextRequest) => {
  if (!data) {
    throw new NotFoundError('Resource not found');
  }
  return ApiResponseHelper.success(data);
});
```

## Migration Steps

### Step 1: Create Route File

Create the route file in the appropriate location:
- `app/api/v1/{domain}/{resource}/route.ts` for standard routes
- `app/api/v1/{domain}/{resource}/[id]/route.ts` for dynamic routes

### Step 2: Import Dependencies

```typescript
import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth, getAuthenticatedUser } from '@/lib/api/auth';
import { validateRequest, parseQueryParams } from '@/lib/api/validator';
```

### Step 3: Import Services

Import services from the server directory:

```typescript
import { ListingService } from '../../../../../../server/src/domains/marketplace/services/listingService';
```

**Note:** Consider creating a shared services directory or aliases to simplify imports.

### Step 4: Convert Express Handler to Next.js Handler

**Before (Express):**
```typescript
static getListings = asyncHandler(async (req: Request, res: Response) => {
  const { status, sellerId } = req.query;
  const result = await ListingService.getListings({ status, sellerId });
  ApiResponseHelper.success(res, result);
});
```

**After (Next.js):**
```typescript
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const { status, sellerId } = queryParams;
  const result = await ListingService.getListings({ status, sellerId });
  return ApiResponseHelper.success(result);
});
```

### Step 5: Handle Authentication

**Before (Express):**
```typescript
if (!req.user) {
  throw new UnauthorizedError('Authentication required');
}
const userId = req.user.id;
```

**After (Next.js):**
```typescript
const user = await requireAuth(request);
const userId = user.id;
```

### Step 6: Handle Validation

**Before (Express):**
```typescript
router.post(
  '/listings',
  validate({ body: marketplaceListingCreateSchema }),
  ListingController.createListing
);
```

**After (Next.js):**
```typescript
export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validatedData = validateRequest(body, marketplaceListingCreateSchema);
  // Use validatedData
});
```

## Best Practices

### 1. Route Organization

- Group routes by domain (marketplace, drops, credits, etc.)
- Use dynamic routes for resource IDs: `[id]/route.ts`
- Use nested routes for sub-resources: `[id]/purchase/route.ts`

### 2. Error Handling

- Always use `withErrorHandler` wrapper
- Throw appropriate error types (`BadRequestError`, `NotFoundError`, etc.)
- Errors are automatically converted to proper API responses

### 3. Authentication

- Use `requireAuth` for protected routes
- Use `getAuthenticatedUser` for optional authentication
- Check roles using `requireRole`, `requireAdmin`, or `requireCreator`

### 4. Validation

- Always validate request bodies and query parameters
- Use Zod schemas for type-safe validation
- Validation errors are automatically formatted

### 5. Response Format

- Use `ApiResponseHelper` for consistent responses
- Use appropriate status codes (200, 201, 204, etc.)
- Include meaningful messages

### 6. Performance

- Use Next.js caching where appropriate
- Set `revalidate` for cacheable routes
- Use `dynamic = 'force-dynamic'` for routes that should never be cached

## Next Steps

1. **Complete Marketplace Routes**
   - Seller routes
   - Tag routes
   - Recommendation routes

2. **Migrate Other Domains**
   - Follow the same pattern for each domain
   - Start with simpler domains (health, content)
   - Then move to complex domains (marketplace, orders)

3. **Update Middleware**
   - Add API route rate limiting
   - Add CORS handling for API routes
   - Add request logging for API routes

4. **Update Configuration**
   - Update `next.config.js` for API optimizations
   - Configure API route caching
   - Set up API route security headers

5. **Testing**
   - Test all migrated routes
   - Verify authentication works
   - Verify validation works
   - Verify error handling works

6. **Documentation**
   - Update API documentation
   - Create OpenAPI/Swagger spec for Next.js routes
   - Update client SDKs if needed

## Migration Checklist

- [ ] Health routes migrated
- [ ] Marketplace routes migrated
- [ ] Drops routes migrated
- [ ] Credits routes migrated
- [ ] Designs routes migrated
- [ ] Creators routes migrated
- [ ] Gemini routes migrated
- [ ] Admin routes migrated
- [ ] Content routes migrated
- [ ] Knowledge-base routes migrated
- [ ] Orders routes migrated
- [ ] Middleware updated for API routes
- [ ] Rate limiting configured
- [ ] CORS configured
- [ ] Error handling tested
- [ ] Authentication tested
- [ ] Validation tested
- [ ] Documentation updated

## Notes

- Server services remain in `server/src/domains/` and are imported directly
- Consider creating a shared services layer or aliases to simplify imports
- Next.js API routes run on the server, so they can use Node.js APIs
- Use `NextRequest` and `NextResponse` for type safety
- Route handlers are async by default in Next.js 15

