#!/bin/bash
# Script to set frontend environment variables as Fly.io secrets
# Usage: ./scripts/set-frontend-secrets.sh [app-name]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

APP_NAME=${1:-landingpage-frontend}

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_prompt() {
    echo -e "${BLUE}[PROMPT]${NC} $1"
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

print_info "Setting frontend secrets for app: $APP_NAME"
echo ""

# Check if app exists
if ! fly apps list | grep -q "$APP_NAME"; then
    print_warn "App '$APP_NAME' doesn't exist. Creating it..."
    fly apps create "$APP_NAME"
    echo ""
fi

# Prompt for VITE_API_URL (required)
print_prompt "Enter VITE_API_URL (e.g., https://landingpage-backend.fly.dev):"
read -r VITE_API_URL
if [ -z "$VITE_API_URL" ]; then
    print_error "VITE_API_URL is required!"
    exit 1
fi

# Prompt for optional variables
print_prompt "Enter VITE_APP_VERSION (optional, press Enter to skip):"
read -r VITE_APP_VERSION

print_prompt "Enter VITE_APP_NAME (optional, press Enter to skip):"
read -r VITE_APP_NAME

print_prompt "Enter VITE_STACK_PROJECT_ID (optional, press Enter to skip):"
read -r VITE_STACK_PROJECT_ID

print_prompt "Enter VITE_STACK_PUBLISHABLE_CLIENT_KEY (optional, press Enter to skip):"
read -r VITE_STACK_PUBLISHABLE_CLIENT_KEY

echo ""
print_info "Setting secrets..."

# Build the secrets command
SECRETS_CMD="fly secrets set -a $APP_NAME VITE_API_URL=\"$VITE_API_URL\""

if [ -n "$VITE_APP_VERSION" ]; then
    SECRETS_CMD="$SECRETS_CMD VITE_APP_VERSION=\"$VITE_APP_VERSION\""
fi

if [ -n "$VITE_APP_NAME" ]; then
    SECRETS_CMD="$SECRETS_CMD VITE_APP_NAME=\"$VITE_APP_NAME\""
fi

if [ -n "$VITE_STACK_PROJECT_ID" ]; then
    SECRETS_CMD="$SECRETS_CMD VITE_STACK_PROJECT_ID=\"$VITE_STACK_PROJECT_ID\""
fi

if [ -n "$VITE_STACK_PUBLISHABLE_CLIENT_KEY" ]; then
    SECRETS_CMD="$SECRETS_CMD VITE_STACK_PUBLISHABLE_CLIENT_KEY=\"$VITE_STACK_PUBLISHABLE_CLIENT_KEY\""
fi

# Execute the secrets command
eval "$SECRETS_CMD"

echo ""
print_info "Secrets set successfully!"
print_info "You can now deploy the frontend with: fly deploy -a $APP_NAME -c fly.toml"

