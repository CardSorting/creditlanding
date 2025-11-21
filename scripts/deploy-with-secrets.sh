#!/bin/bash
# Deployment script that uses local environment variables as build args
# Usage: 
#   VITE_API_URL=... VITE_APP_VERSION=... ./scripts/deploy-with-secrets.sh [app-name]
#   OR set them in your shell: export VITE_API_URL=... then run the script

set -e

APP_NAME=${1:-landingpage-frontend}

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if fly CLI is installed
if ! command -v fly &> /dev/null; then
    print_error "Fly CLI is not installed. Install it from https://fly.io/docs/getting-started/installing-flyctl/"
    exit 1
fi

print_info "Deploying $APP_NAME with build args from environment variables..."

# Check which VITE_* environment variables are set
BUILD_ARGS=""
MISSING_SECRETS=""

if [ -n "$VITE_API_URL" ]; then
    BUILD_ARGS="$BUILD_ARGS --build-arg VITE_API_URL=$VITE_API_URL"
    print_info "✓ VITE_API_URL is set"
else
    MISSING_SECRETS="$MISSING_SECRETS VITE_API_URL"
fi

if [ -n "$VITE_APP_VERSION" ]; then
    BUILD_ARGS="$BUILD_ARGS --build-arg VITE_APP_VERSION=$VITE_APP_VERSION"
    print_info "✓ VITE_APP_VERSION is set"
fi

if [ -n "$VITE_APP_NAME" ]; then
    BUILD_ARGS="$BUILD_ARGS --build-arg VITE_APP_NAME=$VITE_APP_NAME"
    print_info "✓ VITE_APP_NAME is set"
fi

if [ -n "$VITE_STACK_PROJECT_ID" ]; then
    BUILD_ARGS="$BUILD_ARGS --build-arg VITE_STACK_PROJECT_ID=$VITE_STACK_PROJECT_ID"
    print_info "✓ VITE_STACK_PROJECT_ID is set"
fi

if [ -n "$VITE_STACK_PUBLISHABLE_CLIENT_KEY" ]; then
    BUILD_ARGS="$BUILD_ARGS --build-arg VITE_STACK_PUBLISHABLE_CLIENT_KEY=$VITE_STACK_PUBLISHABLE_CLIENT_KEY"
    print_info "✓ VITE_STACK_PUBLISHABLE_CLIENT_KEY is set"
fi

if [ -n "$MISSING_SECRETS" ]; then
    print_warn "Missing required secrets:$MISSING_SECRETS"
    print_info "Set them as environment variables before running this script:"
    print_info "  export VITE_API_URL='https://your-backend-url.fly.dev'"
    print_info "  ./scripts/deploy-with-secrets.sh"
    exit 1
fi

if [ -n "$BUILD_ARGS" ]; then
    print_info "Deploying with build args..."
    fly deploy -a "$APP_NAME" -c fly.toml $BUILD_ARGS
else
    print_warn "No build args to pass. Deploying normally..."
    fly deploy -a "$APP_NAME" -c fly.toml
fi

print_info "Deployment complete!"

