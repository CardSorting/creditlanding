# Next.js Route Handler Examples

## Using Route Handler Utilities

This guide shows how to use the comprehensive route handler utilities from `@/lib/api/route-handler-utils`.

---

## Basic Example: GET Handler

```typescript
import { createGetHandler, successResponse } from '@/lib/api/route-handler-utils';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';

const querySchema = z.object({
  page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
});

// GET /api/v1/items
export const { GET } = createGetHandler(
  async ({ query, user }) => {
    const { page, limit } = query as { page: number; limit: number };
    
    // Fetch data
    const items = await fetchItems(page, limit);
    
    return successResponse({ items }, 'Items retrieved successfully');
  },
  {
    requireAuth: false, // Optional: defaults to false
    validateQuery: querySchema,
    routeConfig: apiRouteConfig.dynamic,
  }
);
```

---

## POST Handler with Validation

```typescript
import { createPostHandler, createdResponse } from '@/lib/api/route-handler-utils';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
});

// POST /api/v1/items
export const { POST } = createPostHandler(
  async ({ body, user }) => {
    // Body is automatically validated and typed
    const { name, description } = body as z.infer<typeof createSchema>;
    
    // Create item
    const item = await createItem({
      name,
      description,
      userId: user!.id, // user is guaranteed because requireAuth: true
    });
    
    return createdResponse(item, 'Item created successfully');
  },
  {
    requireAuth: true, // User must be authenticated
    validateBody: createSchema,
  }
);
```

---

## Dynamic Route with Params

```typescript
import { createRouteHandlers, successResponse } from '@/lib/api/route-handler-utils';
import { z } from 'zod';

const paramsSchema = z.object({
  id: z.string().uuid(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

// GET /api/v1/items/[id]
// PATCH /api/v1/items/[id]
// DELETE /api/v1/items/[id]
export const { GET, PATCH, DELETE } = createRouteHandlers(
  {
    GET: async ({ params }) => {
      const { id } = params; // Automatically typed from paramsSchema
      
      const item = await getItemById(id);
      
      return successResponse({ data: item }, 'Item retrieved');
    },
    
    PATCH: async ({ params, body, user }) => {
      const { id } = params;
      const updates = body as z.infer<typeof updateSchema>;
      
      const updated = await updateItem(id, updates, user!.id);
      
      return successResponse(updated, 'Item updated');
    },
    
    DELETE: async ({ params, user }) => {
      const { id } = params;
      
      await deleteItem(id, user!.id);
      
      return successResponse({ id }, 'Item deleted');
    },
  },
  {
    requireAuth: true,
    validateParams: paramsSchema,
    validateBody: updateSchema, // Applies to PATCH
  }
);
```

---

## Role-Based Access Control

```typescript
import { createGetHandler } from '@/lib/api/route-handler-utils';

// GET /api/v1/admin/stats
export const { GET } = createGetHandler(
  async ({ user }) => {
    // user is guaranteed to be admin
    const stats = await getAdminStats();
    
    return successResponse(stats, 'Stats retrieved');
  },
  {
    requireAdmin: true, // Only admins can access
  }
);
```

---

## Multiple Roles

```typescript
import { createGetHandler } from '@/lib/api/route-handler-utils';

// GET /api/v1/creators/dashboard
export const { GET } = createGetHandler(
  async ({ user }) => {
    // user is guaranteed to be admin or creator
    const dashboard = await getCreatorDashboard(user!.id);
    
    return successResponse(dashboard, 'Dashboard retrieved');
  },
  {
    requireRole: ['admin', 'creator'], // Admin or creator can access
  }
);
```

---

## Complete Example: Full CRUD

```typescript
// app/api/v1/posts/route.ts
import { createRouteHandlers, successResponse, createdResponse } from '@/lib/api/route-handler-utils';
import { z } from 'zod';

const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
});

const createSchema = z.object({
  title: z.string().min(1),
  content: z.string(),
  published: z.boolean().optional(),
});

// GET /api/v1/posts - List posts
// POST /api/v1/posts - Create post
export const { GET, POST } = createRouteHandlers(
  {
    GET: async ({ query }) => {
      const posts = await getPosts(query);
      return successResponse(posts, 'Posts retrieved');
    },
    
    POST: async ({ body, user }) => {
      const post = await createPost(body, user!.id);
      return createdResponse(post, 'Post created');
    },
  },
  {
    requireAuth: true, // Both require auth
    validateQuery: querySchema,
    validateBody: createSchema,
  }
);
```

```typescript
// app/api/v1/posts/[id]/route.ts
import { createRouteHandlers } from '@/lib/api/route-handler-utils';
import { z } from 'zod';

const paramsSchema = z.object({
  id: z.string().uuid(),
});

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().optional(),
  published: z.boolean().optional(),
});

// GET /api/v1/posts/[id] - Get single post
// PATCH /api/v1/posts/[id] - Update post
// DELETE /api/v1/posts/[id] - Delete post
export const { GET, PATCH, DELETE } = createRouteHandlers(
  {
    GET: async ({ params }) => {
      const post = await getPostById(params.id);
      return successResponse({ data: post }, 'Post retrieved');
    },
    
    PATCH: async ({ params, body, user }) => {
      const updated = await updatePost(params.id, body, user!.id);
      return successResponse(updated, 'Post updated');
    },
    
    DELETE: async ({ params, user }) => {
      await deletePost(params.id, user!.id);
      return successResponse({ id: params.id }, 'Post deleted');
    },
  },
  {
    requireAuth: true,
    validateParams: paramsSchema,
    validateBody: updateSchema,
  }
);
```

---

## Benefits

### Before (Without Utilities)
```typescript
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  // ... validation logic
  // ... handler logic
});
```

### After (With Utilities)
```typescript
export const { GET } = createGetHandler(
  async ({ params, query, user }) => {
    const { id } = params; // Already awaited and typed
    // ... handler logic
  },
  {
    requireAuth: true,
    validateParams: z.object({ id: z.string() }),
    validateQuery: z.object({ page: z.string().optional() }),
  }
);
```

**Benefits:**
- ✅ Reduced boilerplate by ~50%
- ✅ Automatic async params handling
- ✅ Automatic validation
- ✅ Type-safe throughout
- ✅ Consistent patterns

---

## Available Utilities

### Functions
- `createTypedRouteHandler<TParams>()` - Full-featured handler creator
- `createGetHandler<TParams>()` - GET handler creator
- `createPostHandler<TParams>()` - POST handler creator
- `createRouteHandlers()` - Multi-method handler creator

### Helpers
- `successResponse<T>(data, message?)` - Success response (200)
- `createdResponse<T>(data, message?)` - Created response (201)
- `errorResponse(error, statusCode?)` - Error response

---

## Route Config Options

```typescript
{
  requireAuth?: boolean;           // Require authentication
  requireRole?: ('admin' | 'creator')[]; // Require specific roles
  requireAdmin?: boolean;          // Require admin role
  validateParams?: ZodSchema;      // Validate route params
  validateQuery?: ZodSchema;       // Validate query params
  validateBody?: ZodSchema;        // Validate request body
  routeConfig?: RouteConfig;       // Route segment config
}
```

---

## Next.js 15 Compliance

All utilities automatically handle:
- ✅ Next.js 15 async params: `params: Promise<{ id: string }>`
- ✅ Automatic param awaiting: `const { id } = await params`
- ✅ Type safety throughout
- ✅ Proper error handling
- ✅ Route segment configs

---

## See Also

- Route Handler Utilities: `src/lib/api/route-handler-utils.ts`
- Route Config: `src/lib/api/route-config.ts`
- Error Handling: `src/lib/api/error-handler.ts`
- Response Helpers: `src/lib/api/response.ts`

