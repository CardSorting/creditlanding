# Fly.io Deployment Guide

Complete guide for deploying the frontend and backend applications to Fly.io.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Environment Variables & Secrets](#environment-variables--secrets)
6. [Deployment Scripts](#deployment-scripts)
7. [Troubleshooting](#troubleshooting)
8. [Best Practices](#best-practices)

## Prerequisites

### 1. Install Fly CLI

```bash
# macOS
brew install flyctl

# Linux
curl -L https://fly.io/install.sh | sh

# Windows (PowerShell)
iwr https://fly.io/install.ps1 -useb | iex
```

### 2. Login to Fly.io

```bash
fly auth login
```

### 3. Verify Installation

```bash
fly version
fly auth whoami
```

## Initial Setup

### Create Applications

```bash
# Create backend app
fly apps create landingpage-backend

# Create frontend app
fly apps create landingpage-frontend
```

### Verify Apps Created

```bash
fly apps list
```

## Backend Deployment

### 1. Set Backend Secrets

Set required environment variables as secrets:

```bash
fly secrets set -a landingpage-backend \
  DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require" \
  NODE_ENV="production" \
  PORT="3000" \
  CORS_ORIGIN="https://landingpage-frontend.fly.dev" \
  API_VERSION="1.0.0"
```

**Optional secrets** (if using these features):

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

### 2. Create PostgreSQL Database (Optional)

If you don't have a database:

```bash
# Create a PostgreSQL database
fly postgres create --name landingpage-db --region iad

# Attach it to your backend app
fly postgres attach landingpage-db -a landingpage-backend
```

### 3. Deploy Backend

```bash
fly deploy -a landingpage-backend -c fly-backend.toml
```

### 4. Verify Backend Deployment

```bash
# Check status
fly status -a landingpage-backend

# Get backend URL
fly status -a landingpage-backend | grep Hostname

# Check logs
fly logs -a landingpage-backend

# Test health endpoint
curl https://landingpage-backend.fly.dev/api/health
```

## Frontend Deployment

### Understanding Frontend Environment Variables

**Important:** Frontend environment variables prefixed with `VITE_` are embedded into the JavaScript bundle at **build time** by Vite. This means they must be available during the Docker build process.

Fly.io secrets set via `fly secrets set` are available at **runtime**, but for build-time variables, you need to pass them as `--build-arg` during deployment.

### 1. Set Frontend Secrets (Runtime)

Set secrets for runtime use (though these won't be available during build):

```bash
fly secrets set -a landingpage-frontend \
  VITE_API_URL="https://landingpage-backend.fly.dev" \
  VITE_APP_VERSION="1.0.0" \
  VITE_APP_NAME="galx-landing"
```

**Note:** These secrets are stored securely but won't be embedded in the build unless passed as build args.

### 2. Deploy Frontend with Build Args

You have three options for deploying the frontend:

#### Option 1: Use the Deployment Script (Recommended)

```bash
# Set environment variables
export VITE_API_URL="https://landingpage-backend.fly.dev"
export VITE_APP_VERSION="1.0.0"
export VITE_APP_NAME="galx-landing"

# Deploy using the script
./scripts/deploy-with-secrets.sh
```

#### Option 2: Deploy with Explicit Build Args

```bash
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_APP_VERSION="1.0.0" \
  --build-arg VITE_APP_NAME="galx-landing"
```

#### Option 3: Use Interactive Secret Setup Script

```bash
# Interactive setup
./scripts/set-frontend-secrets.sh

# Then deploy
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_APP_VERSION="1.0.0" \
  --build-arg VITE_APP_NAME="galx-landing"
```

### 3. Verify Frontend Deployment

```bash
# Check status
fly status -a landingpage-frontend

# Get frontend URL
fly status -a landingpage-frontend | grep Hostname

# Check logs
fly logs -a landingpage-frontend

# Visit the app
open https://landingpage-frontend.fly.dev
```

## Environment Variables & Secrets

### Backend Secrets

Backend secrets are available at runtime. Set them using:

```bash
fly secrets set -a landingpage-backend KEY="value"
```

**Required Backend Secrets:**
- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - Environment (usually "production")
- `PORT` - Server port (usually "3000")
- `CORS_ORIGIN` - Frontend URL for CORS

### Frontend Build Args

Frontend build-time variables must be passed as `--build-arg` during deployment:

**Required Frontend Build Args:**
- `VITE_API_URL` - Backend API URL
- `VITE_APP_VERSION` - Application version (optional)
- `VITE_APP_NAME` - Application name (optional)

**Optional Frontend Build Args:**
- `VITE_STACK_PROJECT_ID` - Stack Auth project ID
- `VITE_STACK_PUBLISHABLE_CLIENT_KEY` - Stack Auth publishable key

### Viewing Secrets

```bash
# List all secrets for an app
fly secrets list -a landingpage-frontend
fly secrets list -a landingpage-backend
```

**Note:** Fly.io doesn't allow reading secret values directly for security reasons.

### Updating Secrets

```bash
# Update a secret (this will restart the app)
fly secrets set -a landingpage-frontend VITE_API_URL="https://new-backend-url.fly.dev"

# Update multiple secrets at once
fly secrets set -a landingpage-frontend \
  VITE_API_URL="https://new-backend-url.fly.dev" \
  VITE_APP_VERSION="2.0.0"
```

## Deployment Scripts

### Available Scripts

1. **`scripts/deploy-with-secrets.sh`** - Deploys frontend with build args from environment variables
2. **`scripts/set-frontend-secrets.sh`** - Interactive script to set frontend secrets
3. **`scripts/deploy-frontend.sh`** - Standard frontend deployment script
4. **`scripts/deploy.sh`** - Deploys both backend and frontend

### Using the Scripts

#### Deploy Frontend with Secrets

```bash
# Set environment variables
export VITE_API_URL="https://landingpage-backend.fly.dev"
export VITE_APP_VERSION="1.0.0"
export VITE_APP_NAME="galx-landing"

# Deploy
./scripts/deploy-with-secrets.sh
```

#### Set Secrets Interactively

```bash
./scripts/set-frontend-secrets.sh
```

#### Deploy Both Apps

```bash
./scripts/deploy.sh both
```

## Troubleshooting

### Build Fails: Environment Variables Not Found

**Problem:** Build logs show "not set" for VITE_* variables.

**Solution:** Pass build args explicitly during deploy:

```bash
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_APP_VERSION="1.0.0" \
  --build-arg VITE_APP_NAME="galx-landing"
```

### Backend Can't Connect to Database

**Problem:** Backend logs show database connection errors.

**Solution:**
1. Verify `DATABASE_URL` is set correctly:
   ```bash
   fly secrets list -a landingpage-backend
   ```
2. Check database is running:
   ```bash
   fly postgres list
   ```
3. Verify database attachment:
   ```bash
   fly postgres list -a landingpage-backend
   ```

### Frontend Can't Reach Backend

**Problem:** Frontend makes requests but gets CORS errors or connection failures.

**Solution:**
1. Verify `VITE_API_URL` is correct in the built bundle (check browser console)
2. Check backend CORS configuration:
   ```bash
   fly secrets set -a landingpage-backend CORS_ORIGIN="https://landingpage-frontend.fly.dev"
   ```
3. Redeploy backend after updating CORS:
   ```bash
   fly deploy -a landingpage-backend -c fly-backend.toml
   ```

### Machines Are Stopped

**Problem:** `fly status` shows machines as "stopped".

**Solution:** This is normal with `auto_stop_machines = true`. Machines will start automatically when traffic arrives. To keep them running:

1. Update `fly.toml`:
   ```toml
   [http_service]
     auto_stop_machines = false
     min_machines_running = 1
   ```
2. Redeploy:
   ```bash
   fly deploy -a landingpage-frontend -c fly.toml
   ```

### Viewing Logs

```bash
# Backend logs
fly logs -a landingpage-backend

# Frontend logs
fly logs -a landingpage-frontend

# Follow logs in real-time
fly logs -a landingpage-backend --follow

# Filter logs
fly logs -a landingpage-backend | grep ERROR
```

### SSH into Machines

```bash
# Backend
fly ssh console -a landingpage-backend

# Frontend
fly ssh console -a landingpage-frontend
```

### Checking Machine Status

```bash
# Detailed status
fly status -a landingpage-frontend

# Machine details
fly machine list -a landingpage-frontend

# Machine logs
fly machine logs <machine-id>
```

## Best Practices

### 1. Use Secrets for Sensitive Data

Always use `fly secrets set` for:
- API keys
- Database URLs
- Authentication tokens
- Any sensitive configuration

### 2. Version Control

- ✅ Commit `fly.toml` files
- ✅ Commit `Dockerfile` files
- ❌ Never commit `.env` files
- ❌ Never commit secret values

### 3. Build Args for Frontend

For frontend build-time variables:
- Use `--build-arg` during deploy
- Or use the `deploy-with-secrets.sh` script
- Don't rely on runtime secrets for build-time variables

### 4. Environment Separation

Consider separate apps for different environments:

```bash
# Development
fly apps create landingpage-frontend-dev
fly apps create landingpage-backend-dev

# Production
fly apps create landingpage-frontend-prod
fly apps create landingpage-backend-prod
```

### 5. Database Migrations

Run migrations before or during deployment:

```bash
# Option 1: Run migrations manually
fly ssh console -a landingpage-backend
npx prisma migrate deploy

# Option 2: Add to release_command in fly.toml
[deploy]
  release_command = "npx prisma migrate deploy"
```

### 6. Health Checks

Both apps have health check endpoints configured:
- Backend: `/api/health` and `/api/health/ready`
- Frontend: `/health` and `/`

Monitor these endpoints:
```bash
curl https://landingpage-backend.fly.dev/api/health
curl https://landingpage-frontend.fly.dev/health
```

### 7. Scaling

Scale your applications as needed:

```bash
# Scale backend
fly scale count 2 -a landingpage-backend

# Scale frontend
fly scale count 2 -a landingpage-frontend

# Scale with specific VM size
fly scale vm shared-cpu-2x -a landingpage-backend
```

### 8. Monitoring

Monitor your applications:

```bash
# View metrics
fly dashboard

# Check app status
fly status -a landingpage-frontend
fly status -a landingpage-backend

# View recent deployments
fly releases -a landingpage-frontend
```

## Quick Reference

### Common Commands

```bash
# List apps
fly apps list

# List secrets
fly secrets list -a landingpage-frontend

# Set secrets
fly secrets set -a landingpage-frontend KEY="value"

# Deploy
fly deploy -a landingpage-frontend -c fly.toml

# Deploy with build args
fly deploy -a landingpage-frontend -c fly.toml --build-arg KEY=value

# View logs
fly logs -a landingpage-frontend

# Check status
fly status -a landingpage-frontend

# SSH into machine
fly ssh console -a landingpage-frontend

# Scale app
fly scale count 2 -a landingpage-frontend

# View releases
fly releases -a landingpage-frontend
```

### Deployment Checklist

- [ ] Fly CLI installed and logged in
- [ ] Apps created (`landingpage-backend`, `landingpage-frontend`)
- [ ] Backend secrets set (DATABASE_URL, NODE_ENV, PORT, CORS_ORIGIN)
- [ ] Database created and attached (if needed)
- [ ] Backend deployed and health check passing
- [ ] Frontend secrets set (VITE_API_URL, etc.)
- [ ] Frontend deployed with build args
- [ ] Frontend health check passing
- [ ] CORS configured correctly
- [ ] Both apps accessible via HTTPS

## Additional Resources

- [Fly.io Documentation](https://fly.io/docs/)
- [Fly.io Secrets](https://fly.io/docs/apps/secrets/)
- [Fly.io Build Secrets](https://fly.io/docs/apps/build-secrets/)
- [Fly.io PostgreSQL](https://fly.io/docs/postgres/)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review Fly.io logs: `fly logs -a <app-name>`
3. Check Fly.io status page: https://status.fly.io
4. Review Fly.io documentation: https://fly.io/docs/

