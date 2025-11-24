# Next.js Structure Guide - World-Class Implementation

## Overview

This document describes the world-class Next.js structure and conventions implemented in this project, following Next.js best practices and industry standards.

## Project Structure

```
landingpage/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API Routes
│   │   │   └── v1/                   # API Version 1
│   │   │       ├── credits/          # Credits domain routes
│   │   │       ├── marketplace/      # Marketplace domain routes
│   │   │       ├── drops/            # Drops domain routes
│   │   │       ├── orders/          # Orders domain routes
│   │   │       ├── health/          # Health check routes
│   │   │       └── ...              # Other domain routes
│   │   ├── (auth)/                   # Auth route group
│   │   ├── (public)/                 # Public route group
│   │   ├── admin/                    # Admin routes
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Home page
│   │   └── ...
│   ├── lib/                          # Shared libraries
│   │   ├── api/                      # API utilities
│   │   │   ├── auth.ts              # Authentication helpers
│   │   │   ├── error-handler.ts     # Error handling
│   │   │   ├── middleware.ts        # Route middleware
│   │   │   ├── response.ts          # Response helpers
│   │   │   └── validator.ts         # Validation utilities
│   │   ├── server-init.ts            # Server initialization
│   │   └── ...
│   ├── components/                   # React components
│   ├── services/                     # Business logic services
│   ├── hooks/                        # React hooks
│   ├── types/                        # TypeScript types
│   └── utils/                        # Utility functions
├── server/                            # Express server (legacy, being migrated)
│   └── src/
│       └── domains/                  # Domain-driven design structure
├── instrumentation.ts                # Next.js instrumentation hook
├── next.config.js                    # Next.js configuration
└── package.json                      # Dependencies
```

## Key Architectural Decisions

### 1. **Next.js App Router**

Using the modern App Router instead of Pages Router for:
- Better performance with React Server Components
- Improved routing with file-system based routing
- Better code splitting and optimization
- Native support for layouts and loading states

### 2. **API Routes Structure**

Following RESTful conventions:
```
/api/v1/[domain]/[resource]/[action]/route.ts
```

Examples:
- `/api/v1/credits/balance/route.ts` → `GET /api/v1/credits/balance`
- `/api/v1/marketplace/listings/[listingId]/purchase/route.ts` → `POST /api/v1/marketplace/listings/:listingId/purchase`

### 3. **Domain-Driven Design**

Maintaining domain separation:
- Each domain has its own route directory
- Services remain in `server/src/domains/[domain]/services/`
- Controllers are replaced by route handlers
- Shared utilities in `src/lib/api/`

### 4. **Middleware System**

Express-like middleware adapted for Next.js:
```typescript
import { createRouteHandler, requireAuthMiddleware, validateMiddleware } from '@/lib/api/middleware';

export const GET = createRouteHandler(
  async (context) => {
    // Handler logic
  },
  requireAuthMiddleware,
  validateMiddleware({ query: schema })
);
```

### 5. **Error Handling**

Centralized error handling:
```typescript
import { withErrorHandler } from '@/lib/api/error-handler';

export const GET = withErrorHandler(async (request: NextRequest) => {
  // Route handler - errors automatically caught and formatted
});
```

### 6. **Authentication**

Type-safe authentication:
```typescript
import { requireAuth, requireRole } from '@/lib/api/auth';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request); // Throws if not authenticated
  const admin = await requireRole(request, 'admin'); // Throws if not admin
});
```

### 7. **Validation**

Zod-based validation:
```typescript
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validated = validateRequest(body, schema);
  // validated is type-safe
});
```

## Server Initialization

### Instrumentation Hook

Next.js instrumentation hook (`instrumentation.ts`) runs once on server startup:
- Initializes database tables
- Starts background job processors
- Starts drop scheduler
- Handles graceful shutdown

### Server Init Module

`src/lib/server-init.ts` provides:
- `initializeServer()` - Initialize all server-side services
- `cleanupServer()` - Cleanup on shutdown
- Graceful shutdown handling

## Best Practices Implemented

### ✅ Type Safety
- Full TypeScript coverage
- Type-safe route handlers
- Type-safe middleware
- Type-safe validation

### ✅ Error Handling
- Centralized error handling
- Custom error classes
- Consistent error responses
- Development vs production error messages

### ✅ Security
- Authentication middleware
- Authorization checks
- Input validation
- Security headers
- Rate limiting (where applicable)

### ✅ Performance
- Standalone output mode
- Optimized package imports
- Image optimization
- Compression enabled
- Proper caching headers

### ✅ Code Organization
- Domain-driven structure
- Separation of concerns
- Reusable utilities
- Consistent patterns

### ✅ API Design
- RESTful conventions
- Consistent response format
- Proper HTTP status codes
- Versioned APIs (`/api/v1/`)

## Migration Pattern

### Express Route → Next.js Route Handler

**Before (Express):**
```typescript
router.get('/credits/balance', asyncHandler(async (req, res) => {
  if (!req.user) {
    return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
  }
  const balance = await CreditOperations.getBalance(req.user.id);
  return ApiResponseHelper.success(res, { balance }, 'Balance retrieved');
}));
```

**After (Next.js):**
```typescript
// src/app/api/v1/credits/balance/route.ts
import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { CreditOperations } from '@/server/src/domains/credits/services/creditOperations';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const balance = await CreditOperations.getBalance(user.id);
  return ApiResponseHelper.success({ balance }, 'Balance retrieved successfully');
});
```

## File Naming Conventions

- **Route handlers**: `route.ts` (Next.js convention)
- **Layouts**: `layout.tsx`
- **Pages**: `page.tsx`
- **Loading states**: `loading.tsx`
- **Error boundaries**: `error.tsx`
- **Not found**: `not-found.tsx`

## Route Groups

Using Next.js route groups for organization:
- `(auth)` - Authentication routes
- `(public)` - Public routes
- No parentheses = regular routes

## Environment Variables

Using Next.js environment variable conventions:
- `NEXT_PUBLIC_*` - Exposed to browser
- `*` - Server-only variables
- Loaded via `next.config.js` env configuration

## Testing Strategy

1. **Unit Tests**: Test individual route handlers
2. **Integration Tests**: Test API endpoints end-to-end
3. **E2E Tests**: Test full user flows
4. **Type Tests**: Ensure TypeScript types are correct

## Deployment

### Standalone Output

Next.js configured for standalone output:
- Optimized for Docker deployments
- Minimal dependencies
- Self-contained build

### Server Initialization

Server initialization runs automatically via instrumentation hook:
- No manual startup scripts needed
- Graceful shutdown handled automatically
- Background jobs start automatically

## Future Improvements

1. **Complete Migration**: Migrate all remaining Express routes
2. **Server Actions**: Use Server Actions where appropriate
3. **Streaming**: Implement streaming responses for large datasets
4. **Edge Runtime**: Use Edge Runtime for appropriate routes
5. **Caching**: Implement proper caching strategies
6. **Monitoring**: Add monitoring and observability
7. **Documentation**: Generate API documentation automatically

## Resources

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Next.js Instrumentation](https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation)

