# Stack Auth Centralization

This document describes the centralized Stack Auth implementation that removes all backward compatibility layers for a streamlined authentication flow.

## Overview

The authentication system has been fully centralized around Stack Auth, removing all localStorage fallbacks and header-based auth alternatives. This creates a single, consistent authentication flow throughout the application.

## Architecture

### Frontend

1. **Centralized Auth Utility** (`src/utils/auth.ts`)
   - Single source of truth for authentication utilities
   - Provides: `getCurrentUser()`, `getAuthToken()`, `isAuthenticated()`, `getUserRole()`
   - Uses Stack Auth exclusively

2. **API Client** (`src/utils/api.ts`)
   - Automatically includes Stack Auth tokens in requests
   - Uses cookies via `credentials: 'include'`
   - No localStorage fallbacks

3. **Auth Context** (`src/contexts/AuthContext.tsx`)
   - Wraps Stack Auth hooks for React components
   - Provides consistent user interface
   - Handles sign-in/sign-up/sign-out flows

4. **Stack Client App** (`src/stack.ts`)
   - Centralized Stack Auth client configuration
   - Validates environment variables on initialization
   - Single point of configuration

### Backend

1. **Stack Server App** (`server/src/infrastructure/auth/stackServerApp.ts`)
   - Centralized Stack Auth server configuration
   - Provides `getUserFromRequest()` for Express middleware
   - Handles token extraction from headers and cookies

2. **Authentication Middleware** (`server/src/shared/middleware/auth.ts`)
   - Uses Stack Auth SDK exclusively
   - No header-based fallbacks
   - Clean, simple authentication flow

## Removed Features

### Frontend
- ❌ localStorage token storage (`auth_token`, `auth_user`)
- ❌ Manual token management
- ❌ Header-based auth fallbacks (`x-user-id`, `x-user-role`)
- ❌ Old auth service methods (deprecated, kept for compatibility)

### Backend
- ❌ Header-based auth fallback (`x-user-id`, `x-user-role`, `x-user-email`)
- ❌ Manual JWT verification (replaced with Stack Auth SDK)

## Migration Guide

### For Frontend Code

**Before:**
```typescript
import { getToken } from '../services/auth';
const token = getToken(); // localStorage
```

**After:**
```typescript
import { getAuthToken } from '../utils/auth';
const token = await getAuthToken(); // Stack Auth
```

**Before:**
```typescript
import { getStoredUser } from '../services/auth';
const user = getStoredUser(); // localStorage
```

**After:**
```typescript
import { getCurrentUser } from '../utils/auth';
const user = await getCurrentUser(); // Stack Auth
```

**For React Components:**
```typescript
import { useAuth } from '../contexts/AuthContext';
const { user, isAuth, loading } = useAuth();
```

### For Backend Code

**Before:**
```typescript
// Header-based auth (removed)
const userId = req.header('x-user-id');
const role = req.header('x-user-role');
```

**After:**
```typescript
// Stack Auth only
if (!req.user) {
  return res.status(401).json({ error: 'Unauthorized' });
}
const { id, role } = req.user;
```

## Benefits

1. **Single Source of Truth**: All auth goes through Stack Auth
2. **Automatic Token Management**: No manual token handling needed
3. **Better Security**: Tokens managed securely via cookies
4. **Simpler Code**: Less code, fewer edge cases
5. **Consistent Behavior**: Same auth flow everywhere

## API Request Flow

1. Frontend makes API request
2. `apiRequest()` automatically:
   - Gets token from Stack Auth (if available)
   - Adds `Authorization: Bearer <token>` header
   - Includes cookies via `credentials: 'include'`
3. Backend middleware:
   - Extracts token from header or cookies
   - Verifies via Stack Auth SDK
   - Attaches user to `req.user`
4. Route handler accesses `req.user`

## Error Handling

- **401 Unauthorized**: Frontend dispatches `auth:unauthorized` event
- **Missing Token**: Request continues without auth, backend handles
- **Invalid Token**: Stack Auth SDK handles verification errors

## Configuration

Required environment variables:
```env
VITE_STACK_PROJECT_ID=your-project-id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key
STACK_SECRET_SERVER_KEY=your-secret-key
DATABASE_URL=your-database-url
```

## Testing

1. Sign in via `/handler/sign-in`
2. Make API calls - tokens automatically included
3. Check `req.user` in backend routes
4. Verify no localStorage usage
5. Confirm cookies are sent with requests

## Troubleshooting

### Tokens Not Being Sent
- Ensure `credentials: 'include'` is set (already configured)
- Check browser cookie settings
- Verify Stack Auth initialization

### Backend Not Recognizing User
- Check `STACK_SECRET_SERVER_KEY` is set
- Verify project IDs match
- Check backend logs for Stack Auth errors

### Old Code Still Using localStorage
- Search codebase for `localStorage.getItem('auth_token')`
- Replace with `getAuthToken()` from `src/utils/auth.ts`
- Update to use `getCurrentUser()` instead of localStorage

