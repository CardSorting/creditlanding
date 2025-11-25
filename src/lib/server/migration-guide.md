# Server Migration Guide

## Overview

This guide explains how to migrate Express server routes to Next.js API route handlers.

## Migration Strategy

### Phase 1: Structure Setup ✅
- Create `src/lib/server/` structure
- Create migration adapters
- Update server initialization

### Phase 2: Route Migration (In Progress)
- Migrate routes domain by domain
- Update imports gradually
- Maintain backward compatibility

### Phase 3: Cleanup
- Remove Express server
- Update all imports
- Remove migration adapters

## Migration Pattern

### Express Controller Pattern

```typescript
// server/src/domains/credits/controllers/creditController.ts
export class CreditController {
  static getBalance = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }
    
    const balance = await CreditService.getBalance(req.user.userId);
    return ApiResponseHelper.success(res, { balance }, 'Balance retrieved');
  });
}
```

### Next.js Route Handler Pattern

```typescript
// src/app/api/v1/credits/balance/route.ts
import { NextRequest } from 'next/server';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { CreditService } from '@/lib/server/domains/credits/services/creditService';

export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const balance = await CreditService.getBalance(user.userId);
  return ApiResponseHelper.success({ balance }, 'Balance retrieved');
});
```

## Key Differences

1. **Request/Response**: Next.js uses `NextRequest`/`NextResponse` instead of Express `Request`/`Response`
2. **Params**: Next.js params are async: `{ params: Promise<{ id: string }> }`
3. **Error Handling**: Use `withErrorHandler` wrapper instead of `asyncHandler`
4. **Auth**: Use `requireAuth()` instead of checking `req.user`
5. **Response**: Use `ApiResponseHelper.success()` without `res` parameter

## Migration Checklist

For each route:

- [ ] Create route file: `src/app/api/v1/{domain}/{route}/route.ts`
- [ ] Convert controller method to route handler
- [ ] Update imports to use `@/lib/server/` paths
- [ ] Add route segment config for optimization
- [ ] Test the route
- [ ] Update client code if needed
- [ ] Remove old Express route

## Route Segment Configs

Add performance optimizations:

```typescript
import { apiRouteConfig } from '@/lib/server/api/route-config';

export const config = apiRouteConfig.dynamic; // or .static, .edge, etc.
```

## Domain Migration Order

1. ✅ Health (simple, no dependencies)
2. ⏳ Credits (foundational)
3. ⏳ Creators (simple queries)
4. ⏳ Designs (simple queries)
5. ⏳ Content (simple queries)
6. ⏳ Knowledge Base (simple queries)
7. ⏳ Drops (complex, many routes)
8. ⏳ Orders (complex, many routes)
9. ⏳ Gemini (complex, AI integration)
10. ⏳ Marketplace (complex, many dependencies)
11. ⏳ Admin (depends on other domains)

## Testing

After migrating each route:

1. Test with curl/Postman
2. Test with frontend
3. Check error handling
4. Verify authentication
5. Check performance

## Rollback Plan

If issues arise:

1. Keep Express server running
2. Use feature flags to switch between old/new routes
3. Gradually migrate users
4. Monitor errors

