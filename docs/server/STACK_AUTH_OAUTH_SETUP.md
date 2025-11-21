# Stack Auth OAuth Setup Guide

This guide explains how OAuth providers (GitHub and Google) are configured and used in the application.

## Overview

The application uses Stack Auth's built-in OAuth support for GitHub and Google authentication. OAuth providers are configured in the Stack Auth dashboard and automatically available through the Stack Auth components.

## Configuration

### Stack Auth Dashboard

OAuth providers are configured in your Stack Auth project dashboard:

1. Go to your Stack Auth project settings
2. Navigate to "OAuth Providers" section
3. Enable GitHub and Google providers
4. Configure OAuth credentials (or use shared keys)

**Note:** Stack Auth provides shared keys for development, but you should configure your own OAuth credentials for production.

### Environment Variables

No additional environment variables are required for OAuth. The OAuth configuration is managed through the Stack Auth dashboard and uses the same project credentials:

```env
VITE_STACK_PROJECT_ID=your-project-id
VITE_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key
STACK_SECRET_SERVER_KEY=your-secret-key
```

## Frontend Implementation

### Components

#### OAuth Buttons Component (`src/components/auth/OAuthButtons.tsx`)

Provides reusable OAuth button components:

```typescript
import { OAuthButtons, GitHubOAuthButton, GoogleOAuthButton } from '@/components/auth/OAuthButtons';

// Both providers
<OAuthButtons />

// Individual providers
<GitHubOAuthButton />
<GoogleOAuthButton />
```

#### Sign-In Page (`src/pages/SignInPage.tsx`)

Full sign-in page with OAuth and credential options:

- OAuth buttons for GitHub and Google
- Credential-based sign-in form
- Automatic redirect after successful authentication

#### Sign-Up Page (`src/pages/SignUpPage.tsx`)

Full sign-up page with OAuth and credential options:

- OAuth buttons for GitHub and Google
- Credential-based sign-up form
- Automatic redirect after successful sign-up

### Usage

#### Using OAuth Buttons

```typescript
import { OAuthButtonGroup } from '@stackframe/react';
import { stackClientApp } from '@/lib/auth';

<OAuthButtonGroup
  app={stackClientApp}
  providers={['github', 'google']}
  fullWidth
  onSignIn={() => {
    // Handle successful sign-in
    navigate('/');
  }}
/>
```

#### Using Stack Auth Sign-In Component

```typescript
import { SignIn, OAuthButtonGroup } from '@stackframe/react';
import { stackClientApp } from '@/lib/auth';

<div>
  {/* OAuth options */}
  <OAuthButtonGroup app={stackClientApp} providers={['github', 'google']} />
  
  {/* Credential sign-in */}
  <SignIn app={stackClientApp} />
</div>
```

## OAuth Flow

1. **User clicks OAuth button** (GitHub or Google)
2. **Redirect to OAuth provider** (handled by Stack Auth)
3. **User authorizes** the application
4. **OAuth provider redirects back** to Stack Auth
5. **Stack Auth creates/updates user** account
6. **User is signed in** automatically
7. **Redirect to application** (configured in `afterSignIn` callback)

## Available Providers

Currently configured:
- ✅ **GitHub** - Uses GitHub OAuth
- ✅ **Google** - Uses Google OAuth

To add more providers:
1. Enable in Stack Auth dashboard
2. Add provider name to `providers` array in `OAuthButtonGroup`

Example:
```typescript
<OAuthButtonGroup
  app={stackClientApp}
  providers={['github', 'google', 'microsoft', 'discord']}
/>
```

## Customization

### Styling

OAuth buttons use Stack Auth's default styling. You can customize them using:

1. **Stack Theme** - Global theme configuration
2. **CSS Classes** - Target Stack Auth classes
3. **Custom Components** - Build your own using Stack Auth hooks

### Redirect URLs

Configure redirect URLs in Stack Auth dashboard:
- **Development**: `http://localhost:5173/handler/*`
- **Production**: `https://yourdomain.com/handler/*`

Stack Auth automatically handles OAuth callbacks through the `/handler/*` routes.

## Backend

No backend changes are required. OAuth authentication is handled entirely by Stack Auth:

1. OAuth tokens are verified by Stack Auth
2. User information is stored in Neon database (via Neon Auth)
3. Backend receives standard Stack Auth tokens
4. Existing authentication middleware works with OAuth users

## Testing

### Development

1. Start development server: `npm run dev`
2. Navigate to `/signin` or `/signup`
3. Click GitHub or Google button
4. Complete OAuth flow
5. Verify user is signed in

### Production Checklist

- [ ] Configure custom OAuth credentials (don't use shared keys)
- [ ] Set production redirect URLs in Stack Auth dashboard
- [ ] Test OAuth flow in production environment
- [ ] Verify user data is stored correctly
- [ ] Test sign-out functionality

## Troubleshooting

### OAuth Button Not Showing

- Check Stack Auth dashboard - ensure providers are enabled
- Verify `providers` array includes correct provider names
- Check browser console for errors

### OAuth Redirect Not Working

- Verify redirect URLs are configured in Stack Auth dashboard
- Check that `/handler/*` routes are properly set up
- Ensure CORS is configured correctly

### User Not Created After OAuth

- Check Neon database connection
- Verify Neon Auth is properly provisioned
- Check Stack Auth logs for errors

## Security Best Practices

1. **Use Custom OAuth Credentials**: Don't rely on shared keys in production
2. **Restrict Redirect URLs**: Only allow your domain's redirect URLs
3. **Monitor OAuth Usage**: Check Stack Auth dashboard for suspicious activity
4. **Keep Secrets Secure**: Never commit OAuth credentials to version control

## Related Documentation

- [Stack Auth OAuth Documentation](https://docs.stack-auth.com/oauth)
- [Neon Auth Best Practices](./STACK_AUTH_IMPROVEMENTS.md)
- [Stack Auth Centralization](./STACK_AUTH_CENTRALIZED_SUMMARY.md)

