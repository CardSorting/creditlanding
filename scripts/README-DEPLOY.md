# Frontend Deployment with Secrets

## Quick Deploy

After setting secrets via CLI:
```bash
fly secrets set -a landingpage-frontend VITE_API_URL="https://landingpage-backend.fly.dev" VITE_APP_VERSION="1.0.0" VITE_APP_NAME="galx-landing"
```

Deploy with secrets as build args:
```bash
# Option 1: Use the deployment script with environment variables
export VITE_API_URL="https://landingpage-backend.fly.dev"
export VITE_APP_VERSION="1.0.0"
export VITE_APP_NAME="galx-landing"
./scripts/deploy-with-secrets.sh

# Option 2: Deploy with explicit build args
fly deploy -a landingpage-frontend -c fly.toml \
  --build-arg VITE_API_URL="https://landingpage-backend.fly.dev" \
  --build-arg VITE_APP_VERSION="1.0.0" \
  --build-arg VITE_APP_NAME="galx-landing"

# Option 3: Standard deploy (secrets won't be in build, only at runtime)
fly deploy -a landingpage-frontend -c fly.toml
```

## Important Notes

- Fly.io secrets set via `fly secrets set` are available at **runtime**, not during build
- For **build-time** variables (Vite needs them), pass them as `--build-arg` during deploy
- The `deploy-with-secrets.sh` script reads from your local environment variables and passes them as build args
