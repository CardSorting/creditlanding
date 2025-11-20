#!/bin/bash
# Deployment script for fly.io
# Usage: ./scripts/deploy.sh [backend|frontend|both]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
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
    print_warn "Not logged in to Fly.io. Please run: fly auth login"
    exit 1
fi

# Get deployment target
TARGET=${1:-both}

deploy_backend() {
    print_info "Deploying backend..."
    
    # Check if app exists
    if ! fly apps list | grep -q "landingpage-backend"; then
        print_warn "Backend app doesn't exist. Creating..."
        fly apps create landingpage-backend
    fi
    
    # Deploy
    fly deploy -a landingpage-backend -c fly-backend.toml
    
    # Check status
    print_info "Checking backend status..."
    fly status -a landingpage-backend
    
    # Get URL
    BACKEND_URL=$(fly status -a landingpage-backend | grep "Hostname" | awk '{print $2}' | head -1)
    if [ ! -z "$BACKEND_URL" ]; then
        print_info "Backend deployed at: https://${BACKEND_URL}"
        print_info "Health check: https://${BACKEND_URL}/api/health"
    fi
}

deploy_frontend() {
    print_info "Deploying frontend..."
    
    # Check if app exists
    if ! fly apps list | grep -q "landingpage-frontend"; then
        print_warn "Frontend app doesn't exist. Creating..."
        fly apps create landingpage-frontend
    fi
    
    # Deploy
    fly deploy -a landingpage-frontend -c fly.toml
    
    # Check status
    print_info "Checking frontend status..."
    fly status -a landingpage-frontend
    
    # Get URL
    FRONTEND_URL=$(fly status -a landingpage-frontend | grep "Hostname" | awk '{print $2}' | head -1)
    if [ ! -z "$FRONTEND_URL" ]; then
        print_info "Frontend deployed at: https://${FRONTEND_URL}"
    fi
}

# Main deployment logic
case $TARGET in
    backend)
        deploy_backend
        ;;
    frontend)
        deploy_frontend
        ;;
    both)
        deploy_backend
        echo ""
        deploy_frontend
        echo ""
        print_info "Deployment complete!"
        print_warn "Remember to update CORS_ORIGIN in backend secrets with frontend URL"
        ;;
    *)
        print_error "Invalid target: $TARGET"
        print_info "Usage: $0 [backend|frontend|both]"
        exit 1
        ;;
esac

