#!/bin/bash
# Deployment script for frontend with environment variable handling
# This script helps deploy the frontend with proper build args from Fly.io secrets

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

APP_NAME="landingpage-frontend"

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

# Check if logged in
if ! fly auth whoami &> /dev/null; then
    print_error "Not logged in to Fly.io. Please run: fly auth login"
    exit 1
fi

print_info "Deploying frontend: $APP_NAME"
echo ""

# Check if app exists
if ! fly apps list | grep -q "$APP_NAME"; then
    print_warn "App '$APP_NAME' doesn't exist. Creating it..."
    fly apps create "$APP_NAME"
    echo ""
fi

# Check if secrets are set
print_info "Checking if required secrets are set..."
SECRETS_CHECK=$(fly secrets list -a "$APP_NAME" 2>/dev/null || echo "")

if echo "$SECRETS_CHECK" | grep -q "VITE_API_URL"; then
    print_info "✓ VITE_API_URL is set"
else
    print_warn "⚠ VITE_API_URL is not set. Set it using:"
    print_warn "  fly secrets set -a $APP_NAME VITE_API_URL=\"https://your-backend-url.fly.dev\""
    echo ""
    read -p "Do you want to continue anyway? (y/N): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_error "Deployment cancelled. Please set secrets first."
        exit 1
    fi
fi

print_info "Deploying frontend..."
print_info "Using Fly.io build secrets (set via 'fly secrets set')..."

# Get secrets and pass them as build secrets
SECRETS=$(fly secrets list -a "$APP_NAME" --json 2>/dev/null | grep -o '"name":"VITE_[^"]*"' | cut -d'"' -f4 || echo "")

if [ -z "$SECRETS" ]; then
    print_warn "No VITE_* secrets found. Deploying without build secrets..."
    fly deploy -a "$APP_NAME" -c fly.toml
else
    print_info "Found secrets: $(echo $SECRETS | tr '\n' ' ')"
    print_info "Deploying with build secrets..."
    
    # Build the deploy command with build secrets
    # Fly.io automatically passes secrets as build secrets when using --build-secret
    # We'll use a script approach to read secrets and pass them
    BUILD_SECRETS=""
    for secret in $SECRETS; do
        BUILD_SECRETS="$BUILD_SECRETS --build-secret $secret"
    done
    
    # Deploy with build secrets
    fly deploy -a "$APP_NAME" -c fly.toml $BUILD_SECRETS
fi

# Check status
print_info "Checking deployment status..."
fly status -a "$APP_NAME"

# Get URL
FRONTEND_URL=$(fly status -a "$APP_NAME" 2>/dev/null | grep "Hostname" | awk '{print $2}' | head -1 || echo "")
if [ ! -z "$FRONTEND_URL" ]; then
    print_info "Frontend deployed at: https://${FRONTEND_URL}"
else
    print_warn "Could not determine frontend URL. Check status with: fly status -a $APP_NAME"
fi

echo ""
print_info "Deployment complete!"
print_info "To update secrets, use: ./scripts/set-frontend-secrets.sh"

