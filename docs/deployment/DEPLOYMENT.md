# Fly.io Deployment Guide

This guide will help you deploy both the frontend and backend to fly.io with production best practices.

> **📖 For a comprehensive deployment guide**, see [FLY_IO_DEPLOYMENT_GUIDE.md](./FLY_IO_DEPLOYMENT_GUIDE.md)

## Quick Start

```bash
# Deploy both apps
./scripts/deploy.sh both

# Or deploy individually
./scripts/deploy.sh backend
./scripts/deploy.sh frontend
```

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) for a detailed checklist.

## Prerequisites

1. Install the Fly CLI: https://fly.io/docs/getting-started/installing-flyctl/
2. Sign up for a Fly.io account: https://fly.io/app/sign-up
3. Login: `fly auth login`

## Backend Deployment

### 1. Create the backend app

```bash
cd /Users/bozoegg/Desktop/landingpage
fly apps create landingpage-backend
```

### 2. Set environment variables

You'll need to set the following secrets for the backend:

```bash
fly secrets set -a landingpage-backend \
  DATABASE_URL="your-postgresql-connection-string" \
  NODE_ENV="production" \
  PORT="3000" \
  CORS_ORIGIN="https://landingpage-frontend.fly.dev" \
  API_VERSION="1.0.0"
```

Optional secrets (if using these features):
```bash
fly secrets set -a landingpage-backend \
  VITE_STACK_PROJECT_ID="your-stack-project-id" \
  VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-publishable-key" \
  STACK_SECRET_SERVER_KEY="your-secret-key" \
  GEMINI_API_KEY="your-gemini-api-key" \
  B2_KEY_ID="your-b2-key-id" \
  B2_APPLICATION_KEY="your-b2-application-key" \
  B2_BUCKET_ID="your-b2-bucket-id" \
  B2_BUCKET_NAME="your-b2-bucket-name" \
  B2_DOWNLOAD_URL="your-b2-download-url"
```

### 3. Create a PostgreSQL database (if you don't have one)

```bash
fly postgres create --name landingpage-db --region iad
fly postgres attach landingpage-db -a landingpage-backend
```

Or use an existing database and set the `DATABASE_URL` secret.

### 4. Deploy the backend

Deploy from the project root directory:

```bash
cd /Users/bozoegg/Desktop/landingpage
fly deploy -a landingpage-backend -c fly-backend.toml
```

### 5. Get the backend URL

After deployment, get your backend URL:
```bash
fly status -a landingpage-backend
```

The URL will be something like: `https://landingpage-backend.fly.dev`

## Frontend Deployment

### 1. Create the frontend app

```bash
cd /Users/bozoegg/Desktop/landingpage
fly apps create landingpage-frontend
```

### 2. Set environment variables (secrets)

Frontend environment variables need to be set as secrets since they're used during the Docker build process. 

**Quick Setup (Interactive):**
```bash
./scripts/set-frontend-secrets.sh
```

**Manual Setup:**
```bash
# Required: API URL pointing to your backend
fly secrets set -a landingpage-frontend \
  VITE_API_URL="https://landingpage-backend.fly.dev"

# Optional: App metadata
fly secrets set -a landingpage-frontend \
  VITE_APP_VERSION="1.0.0" \
  VITE_APP_NAME="galx-landing"

# Optional: Stack Auth configuration (if using authentication)
fly secrets set -a landingpage-frontend \
  VITE_STACK_PROJECT_ID="your-stack-project-id" \
  VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-publishable-client-key"
```

**Note:** These secrets are available as environment variables during the Docker build and will be embedded into the frontend bundle by Vite.

For detailed information about frontend environment variables, see [FRONTEND_ENV_VARS.md](./FRONTEND_ENV_VARS.md).

### 3. Deploy the frontend

**Option 1: Using the deployment script (recommended)**
```bash
./scripts/deploy-frontend.sh
```

**Option 2: Manual deployment**
```bash
fly deploy -a landingpage-frontend -c fly.toml
```

**Important:** Fly.io secrets are available as environment variables during the Docker build. The Dockerfile uses `ARG` to accept these variables and pass them to Vite. Make sure all required secrets are set before deploying.

**Note:** If you need to pass build args explicitly (e.g., if secrets aren't being picked up), you can use:
```bash
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_STACK_PROJECT_ID="your-project-id" \
  --build-arg VITE_STACK_PUBLISHABLE_CLIENT_KEY="your-key"
```

### 4. Get the frontend URL

After deployment, get your frontend URL:
```bash
fly status -a landingpage-frontend
```

The URL will be something like: `https://landingpage-frontend.fly.dev`

## Update CORS Configuration

After deploying both apps, update the backend CORS origin to include your frontend URL:

```bash
fly secrets set -a landingpage-backend \
  CORS_ORIGIN="https://landingpage-frontend.fly.dev"
```

Then redeploy the backend:
```bash
fly deploy -a landingpage-backend -c fly-backend.toml
```

## Monitoring and Logs

### View logs

Backend logs:
```bash
fly logs -a landingpage-backend
```

Frontend logs:
```bash
fly logs -a landingpage-frontend
```

### Check status

Backend status:
```bash
fly status -a landingpage-backend
```

Frontend status:
```bash
fly status -a landingpage-frontend
```

### SSH into machines

Backend:
```bash
fly ssh console -a landingpage-backend
```

Frontend:
```bash
fly ssh console -a landingpage-frontend
```

## Troubleshooting

### Backend issues

1. **Database connection errors**: Verify `DATABASE_URL` is set correctly
2. **Prisma migration errors**: Check that migrations are up to date
3. **Port binding errors**: Ensure `PORT` environment variable is set to 3000

### Frontend issues

1. **API connection errors**: Verify `VITE_API_URL` points to your backend URL
2. **Build errors**: Check that all dependencies are installed
3. **Routing issues**: Ensure nginx configuration is correct for SPA routing

### Common fixes

- Restart machines: `fly apps restart -a <app-name>`
- Scale up: `fly scale count 1 -a <app-name>`
- Check machine status: `fly status -a <app-name>`

## Updating Deployments

To update either app after making changes:

1. Make your code changes
2. Commit and push to git (optional but recommended)
3. Deploy:
   - Backend: `fly deploy -a landingpage-backend -c fly-backend.toml`
   - Frontend: `fly deploy -a landingpage-frontend -c fly.toml`

## Cost Optimization

Both apps are configured with:
- Auto-scaling (machines stop when idle)
- Minimum 0 machines running
- Shared CPU (cheaper)
- Minimal memory allocation

You can adjust these in the `fly.toml` files if needed.

## Production Best Practices

### 1. Health Checks
- **Liveness checks**: Verify the app is running (`/api/health` for backend, `/health` for frontend)
- **Readiness checks**: Verify the app is ready to serve traffic
- Health checks run automatically and restart unhealthy machines

### 2. Security
- Both apps run as non-root users
- Security headers configured in nginx
- HTTPS enforced
- Content Security Policy headers
- No sensitive data in Docker images

### 3. Performance
- Multi-stage Docker builds for smaller images
- Layer caching optimized for faster builds
- Gzip compression enabled
- Static asset caching (1 year)
- Connection pooling ready (configure in your app)

### 4. Monitoring
- Health check endpoints available
- Fly.io metrics dashboard
- Log aggregation via `fly logs`
- Source maps enabled for production debugging

### 5. Database Connection Pooling
For PostgreSQL, configure connection pooling in your app:
```typescript
// Example: Use pgBouncer or connection pooler
// Set DATABASE_URL to use connection pooler URL
// Format: postgresql://user:pass@host:port/db?pgbouncer=true
```

### 6. Scaling
Scale horizontally:
```bash
# Scale backend
fly scale count 2 -a landingpage-backend

# Scale frontend (usually not needed, but possible)
fly scale count 2 -a landingpage-frontend
```

### 7. Zero-Downtime Deployments
- Use canary deployments: `fly deploy --strategy canary`
- Health checks ensure new instances are healthy before routing traffic
- Old instances remain until new ones are ready

### 8. Environment Variables
Use Fly secrets for sensitive data:
```bash
# Set secrets (encrypted at rest)
fly secrets set -a landingpage-backend SECRET_KEY=value

# List secrets (values hidden)
fly secrets list -a landingpage-backend

# Remove secrets
fly secrets unset -a landingpage-backend SECRET_KEY
```

### 9. Database Migrations
Migrations run automatically on deployment via Dockerfile CMD.
For manual migrations:
```bash
fly ssh console -a landingpage-backend
npx prisma migrate deploy
```

### 10. Backup Strategy
- Use Fly Postgres with automatic backups
- Or configure external backup for your database
- Test restore procedures regularly

