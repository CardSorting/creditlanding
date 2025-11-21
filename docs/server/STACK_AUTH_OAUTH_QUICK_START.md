# Stack Auth OAuth Quick Start

## Quick Setup

### 1. Enable OAuth Providers in Stack Auth Dashboard

1. Go to your Stack Auth project dashboard
2. Navigate to **Settings** → **OAuth Providers**
3. Enable **GitHub** and **Google** providers
4. Use **Shared Keys** for development (or configure your own OAuth apps for production)

### 2. Configure Redirect URLs

In Stack Auth dashboard, set redirect URLs:
- **Development**: `http://localhost:5173/handler/*`
- **Production**: `https://yourdomain.com/handler/*`

### 3. That's It!

The OAuth buttons will automatically appear on your sign-in and sign-up pages. No code changes needed - Stack Auth handles everything automatically.

## What Was Added

### New Components

1. **`src/components/auth/OAuthButtons.tsx`**
   - Reusable OAuth button components
   - Automatically shows enabled providers from Stack Auth dashboard

2. **`src/pages/SignInPage.tsx`**
   - Full sign-in page with OAuth and credential options
   - Shows GitHub and Google buttons (if enabled in dashboard)

3. **`src/pages/SignUpPage.tsx`**
   - Full sign-up page with OAuth and credential options
   - Shows GitHub and Google buttons (if enabled in dashboard)

### Updated Routes

- `/signin` - New sign-in page with OAuth
- `/signup` - New sign-up page with OAuth
- `/sign-in` - Legacy route (redirects to handler)
- `/sign-up` - Legacy route (redirects to handler)

## How It Works

1. User clicks GitHub or Google button
2. Redirects to OAuth provider (handled by Stack Auth)
3. User authorizes the application
4. OAuth provider redirects back to `/handler/*` route
5. Stack Auth processes the OAuth callback
6. User is automatically signed in
7. Redirects to home page

## Testing

1. Start dev server: `npm run dev`
2. Navigate to `/signin` or `/signup`
3. Click GitHub or Google button
4. Complete OAuth flow
5. Verify you're signed in

## Production Setup

For production, configure your own OAuth apps:

### GitHub OAuth App
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth App
3. Set Authorization callback URL: `https://yourdomain.com/handler/oauth/github/callback`
4. Copy Client ID and Client Secret
5. Add to Stack Auth dashboard

### Google OAuth App
1. Go to Google Cloud Console → APIs & Services → Credentials
2. Create OAuth 2.0 Client ID
3. Set Authorized redirect URIs: `https://yourdomain.com/handler/oauth/google/callback`
4. Copy Client ID and Client Secret
5. Add to Stack Auth dashboard

## Troubleshooting

**OAuth buttons not showing?**
- Check Stack Auth dashboard - ensure providers are enabled
- Verify redirect URLs are configured correctly
- Check browser console for errors

**OAuth redirect not working?**
- Verify `/handler/*` routes are set up (already configured in App.tsx)
- Check CORS settings
- Ensure redirect URLs match exactly in Stack Auth dashboard

## Related Documentation

- [Full OAuth Setup Guide](./STACK_AUTH_OAUTH_SETUP.md)
- [Stack Auth Centralization](./STACK_AUTH_CENTRALIZED_SUMMARY.md)

