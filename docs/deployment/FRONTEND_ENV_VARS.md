# Frontend Environment Variables for Fly.io

This guide explains how to set and use frontend environment variables (VITE_*) when deploying to Fly.io.

## Overview

Frontend environment variables prefixed with `VITE_` are embedded into the JavaScript bundle at **build time** by Vite. This means they must be available during the Docker build process.

## Required Environment Variables

### VITE_API_URL (Required)
The base URL of your backend API.

```bash
fly secrets set -a landingpage-frontend VITE_API_URL="https://landingpage-backend.fly.dev"
```

### Optional Variables

#### VITE_APP_VERSION
Application version string.

```bash
fly secrets set -a landingpage-frontend VITE_APP_VERSION="1.0.0"
```

#### VITE_APP_NAME
Application name.

```bash
fly secrets set -a landingpage-frontend VITE_APP_NAME="galx-landing"
```

#### VITE_STACK_PROJECT_ID
Stack Auth project ID (if using authentication).

```bash
fly secrets set -a landingpage-frontend VITE_STACK_PROJECT_ID="your-project-id"
```

#### VITE_STACK_PUBLISHABLE_CLIENT_KEY
Stack Auth publishable client key (if using authentication).

```bash
fly secrets set -a landingpage-frontend VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-publishable-key"
```

## Setting All Variables at Once

You can set multiple secrets in one command:

```bash
fly secrets set -a landingpage-frontend \
  VITE_API_URL="https://landingpage-backend.fly.dev" \
  VITE_APP_VERSION="1.0.0" \
  VITE_APP_NAME="galx-landing" \
  VITE_STACK_PROJECT_ID="your-project-id" \
  VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-publishable-key"
```

## Using the Helper Script

For an interactive setup, use the provided script:

```bash
./scripts/set-frontend-secrets.sh
```

This script will prompt you for each variable and set them as Fly.io secrets.

## Deployment

### Option 1: Standard Deployment (Recommended)

After setting secrets, deploy normally:

```bash
fly deploy -a landingpage-frontend -c fly.toml
```

**Note:** Fly.io secrets are available as environment variables during build, but Docker `ARG` needs explicit passing. If your build fails because variables aren't found, use Option 2.

### Option 2: Deployment with Explicit Build Args

If secrets aren't being picked up automatically, pass them explicitly as build args:

```bash
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_STACK_PROJECT_ID="your-project-id" \
  --build-arg VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-key"
```

### Option 3: Using the Deployment Script

Use the provided deployment script which includes checks:

```bash
./scripts/deploy-frontend.sh
```

## How It Works

1. **Secrets Storage**: Fly.io stores secrets securely and makes them available as environment variables during the Docker build.

2. **Dockerfile**: The `deploy/Dockerfile.frontend` uses `ARG` to accept build arguments and `ENV` to set them as environment variables that Next.js can read.

3. **Build Process**: During `npm run build`, Vite reads the `VITE_*` environment variables and embeds them into the JavaScript bundle.

4. **Runtime**: The embedded values are available in your frontend code via `import.meta.env.VITE_*`.

## Verifying Variables

After deployment, you can verify that variables were embedded correctly by:

1. Inspecting the built JavaScript bundle
2. Checking browser console: `console.log(import.meta.env)`
3. Using the browser's developer tools to inspect the network requests

## Troubleshooting

### Variables Not Found During Build

If you see errors about missing environment variables:

1. **Check secrets are set**:
   ```bash
   fly secrets list -a landingpage-frontend
   ```

2. **Pass build args explicitly** (see Option 2 above)

3. **Check Dockerfile**: Ensure `ARG` declarations match your variable names

### Variables Not Available at Runtime

Remember: Vite only embeds variables that:
- Start with `VITE_`
- Are available during the build process
- Are referenced in your code via `import.meta.env.VITE_*`

### Updating Variables

To update environment variables:

1. Set new secrets:
   ```bash
   fly secrets set -a landingpage-frontend VITE_API_URL="https://new-backend-url.fly.dev"
   ```

2. Redeploy:
   ```bash
   fly deploy -a landingpage-frontend -c fly.toml
   ```

**Important:** Changing secrets requires a rebuild. The old values are embedded in the existing bundle.

## Best Practices

1. **Use Secrets for Sensitive Data**: Always use `fly secrets set` for API keys, tokens, and other sensitive information.

2. **Set Required Variables**: At minimum, set `VITE_API_URL` to point to your backend.

3. **Version Your Config**: Consider including version information in `VITE_APP_VERSION` for debugging.

4. **Document Your Variables**: Keep a list of required and optional variables for your team.

5. **Test Locally First**: Test your build locally with the same environment variables before deploying.

## Related Files

- `deploy/Dockerfile.frontend` - Docker build configuration
- `fly.toml` - Fly.io deployment configuration
- `scripts/set-frontend-secrets.sh` - Interactive secret setup script
- `scripts/deploy-frontend.sh` - Deployment helper script
- `src/utils/api.ts` - Example usage of `VITE_API_URL`
- `src/stack.ts` - Example usage of Stack Auth variables

