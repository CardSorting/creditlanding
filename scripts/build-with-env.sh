#!/bin/sh
# Build script that reads VITE_* environment variables (from Fly.io secrets)
# and ensures they're available for Vite build

set -e

# Export VITE_* variables if they exist (Fly.io secrets are available as env vars)
# These will be picked up by Vite during the build process
export VITE_API_URL="${VITE_API_URL}"
export VITE_APP_VERSION="${VITE_APP_VERSION}"
export VITE_APP_NAME="${VITE_APP_NAME}"
export VITE_STACK_PROJECT_ID="${VITE_STACK_PROJECT_ID}"
export VITE_STACK_PUBLISHABLE_CLIENT_KEY="${VITE_STACK_PUBLISHABLE_CLIENT_KEY}"

# Run the build
npm run build

