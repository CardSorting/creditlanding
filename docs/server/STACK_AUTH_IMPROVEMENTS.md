# Stack Auth Integration Improvements

This document describes the improvements made to the Stack Auth (Neon Auth) integration flow.

## Overview

The Stack Auth integration has been improved to use the official Stack Auth SDK on both frontend and backend, replacing manual JWT verification with proper token management.

## Changes Made

### Backend Improvements

1. **Installed Stack Server SDK**
   - Added `@stackframe/stack` package for server-side authentication
   - Provides official token verification and user management

2. **Created Stack Server App Configuration**
   - File: `server/src/infrastructure/auth/stackServerApp.ts`
   - Centralized Stack Auth server configuration
   - Handles token extraction from Authorization headers and cookies
   - Provides `getUserFromRequest()` function for Express middleware

3. **Updated Authentication Middleware**
   - File: `server/src/shared/middleware/auth.ts`
   - Now uses Stack Auth SDK instead of manual JWT verification
   - Priority order:
     1. Stack Auth token (via Authorization header or cookies)
     2. Header-based auth (fallback for development)

### Frontend Improvements

1. **Updated API Client**
   - File: `src/utils/api.ts`
   - Now integrates with Stack Auth for token management
   - Automatically includes cookies for Stack Auth token handling
   - Falls back to localStorage tokens for backward compatibility

2. **Enhanced Token Management**
   - Uses Stack Auth's built-in cookie-based token management
   - Automatically sends credentials with API requests
   - Handles token refresh automatically via Stack Auth

## Benefits

1. **Security**: Uses official Stack Auth SDK with proper token verification
2. **Reliability**: Automatic token refresh and management
3. **Maintainability**: Single source of truth for authentication
4. **Compatibility**: Maintains backward compatibility with existing code

## Configuration

The following environment variables are required:

```env
VITE_STACK_PROJECT_ID=your-project-id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key
STACK_SECRET_SERVER_KEY=your-secret-key
DATABASE_URL=your-database-url
```

## Usage

### Backend

The authentication middleware automatically extracts user information from Stack Auth tokens:

```typescript
// Middleware automatically attaches user to req.user
app.use(attachAuthenticatedUser);

// Access user in routes
app.get('/api/protected', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // req.user contains: { id, userId, email, role }
});
```

### Frontend

The API client automatically includes Stack Auth tokens:

```typescript
import { apiGet } from './utils/api';

// Tokens are automatically included
const data = await apiGet('/api/protected');
```

## Migration Notes

- Existing code using localStorage tokens will continue to work (fallback)
- Header-based auth (x-user-id, x-user-role) still works for development
- Stack Auth tokens take priority over header-based auth
- Cookies are automatically managed by Stack Auth

## Testing

To test the integration:

1. Sign in via Stack Auth (`/handler/sign-in`)
2. Make API calls - tokens should be automatically included
3. Check backend logs for successful user extraction
4. Verify `req.user` is populated in protected routes

## Troubleshooting

### Tokens Not Being Sent

- Ensure `credentials: 'include'` is set in fetch requests (already configured)
- Check that cookies are enabled in browser
- Verify Stack Auth is properly initialized

### Backend Not Recognizing User

- Check that `STACK_SECRET_SERVER_KEY` is set correctly
- Verify `VITE_STACK_PROJECT_ID` matches between frontend and backend
- Check backend logs for Stack Auth errors

### Token Verification Fails

- Ensure environment variables are loaded correctly
- Verify Stack Auth project is properly configured
- Check that tokens haven't expired (Stack Auth handles refresh automatically)

