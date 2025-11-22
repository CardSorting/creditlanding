# Stack Auth Streamlined Architecture

This document describes the fully centralized and streamlined Stack Auth implementation.

## Architecture Overview

### Frontend (`src/lib/auth/`)

Single entry point for all frontend authentication:

```typescript
import { 
  stackClientApp,      // Stack Auth client instance
  getCurrentUser,      // Get current user
  getAuthToken,        // Get auth token
  isAuthenticated,     // Check auth status
  getUserRole,         // Get user role
  AuthProvider,        // React context provider
  useAuth,             // React hook
  auth,                // Auth flow helpers
} from '@/lib/auth';
```

### Backend (`server/src/lib/auth/`)

Single entry point for all backend authentication:

```typescript
import {
  stackServerApp,           // Stack Auth server instance
  getAuthUser,              // Get user from request
  requireAuth,              // Require authentication
  requireRole,              // Require specific role
  requireAdmin,             // Require admin role
  requireCreator,           // Require creator role
  requireAuthMiddleware,    // Express middleware
  requireRoleMiddleware,    // Express middleware for roles
  requireAdminMiddleware,   // Express middleware for admin
  requireCreatorMiddleware, // Express middleware for creator
  optionalAuthMiddleware,   // Optional auth middleware
} from '@/lib/auth';
```

## Usage Examples

### Frontend

#### React Components
```typescript
import { useAuth } from '@/lib/auth';

function MyComponent() {
  const { user, isAuth, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuth) return <div>Please sign in</div>;
  
  return <div>Hello, {user?.email}</div>;
}
```

#### Programmatic Auth Checks
```typescript
import { auth, isAuthenticated, getUserRole } from '@/lib/auth';

// Check if authenticated
if (await isAuthenticated()) {
  // User is authenticated
}

// Check role
const role = await getUserRole();
if (role === 'admin') {
  // User is admin
}

// Use auth helpers
await auth.signOut();
auth.signIn(); // Redirects to sign-in
```

#### API Requests
```typescript
import { apiGet } from '@/utils/api';
// Auth is automatically included via centralized API client
const data = await apiGet('/api/protected');
```

### Backend

#### Route Protection
```typescript
import { requireAuthMiddleware, requireAdminMiddleware } from '@/lib/auth';

// Require authentication
router.get('/protected', requireAuthMiddleware, handler);

// Require admin role
router.get('/admin-only', requireAdminMiddleware, handler);

// Require specific role
router.get('/creator-only', requireRoleMiddleware('creator'), handler);
```

#### In Route Handlers
```typescript
import { getAuthUser, requireAuth, requireAdmin } from '@/lib/auth';

// Get user (may be null)
const user = await getAuthUser(req);
if (!user) {
  return res.status(401).json({ error: 'Unauthorized' });
}

// Require auth (throws if not authenticated)
const user = await requireAuth(req);

// Require admin (throws if not admin)
const admin = await requireAdmin(req);
```

#### Using Middleware
```typescript
import { attachAuthenticatedUser } from '@/shared/middleware/auth';
import { requireAuthMiddleware } from '@/lib/auth';

// Attach user to request (optional)
app.use(attachAuthenticatedUser);

// Protect specific routes
router.get('/api/protected', requireAuthMiddleware, (req, res) => {
  // req.user is guaranteed to exist
  res.json({ user: req.user });
});
```

## Migration Guide

### Frontend

**Old:**
```typescript
import { stackClientApp } from '@/stack';
import { getAuthToken } from '@/utils/auth';
import { useAuth } from '@/contexts/AuthContext';
```

**New:**
```typescript
import { stackClientApp, getAuthToken, useAuth } from '@/lib/auth';
```

### Backend

**Old:**
```typescript
import { getUserFromRequest } from '@/infrastructure/auth/stackServerApp';
import { requireRoles } from '@/shared/middleware/auth';
```

**New:**
```typescript
import { getAuthUser, requireRoleMiddleware } from '@/lib/auth';
```

## Benefits

1. **Single Import Point**: All auth functionality from one place
2. **Consistent API**: Same patterns across frontend and backend
3. **Type Safety**: Full TypeScript support
4. **Easy to Use**: Simple, intuitive API
5. **Well Documented**: Clear examples and patterns
6. **Maintainable**: Centralized changes affect entire app

## File Structure

```
src/lib/auth/
  index.ts          # Frontend auth exports

server/src/lib/auth/
  index.ts          # Backend auth exports
  middleware.ts     # Express middleware helpers
```

## Best Practices

1. **Always use centralized imports**: Import from `@/lib/auth`, not from individual files
2. **Use middleware for route protection**: Prefer middleware over manual checks
3. **Handle errors properly**: Auth functions throw errors that should be caught
4. **Use TypeScript types**: Import types from `@/lib/auth` for type safety
5. **Check loading state**: In React, always check `loading` before using `user`

