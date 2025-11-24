#!/bin/bash
# Build script for frontend that passes Fly.io secrets as build args
# This script is used by Fly.io during deployment

set -e

# Build arguments from environment variables (Fly.io secrets)
# Support both NEXT_PUBLIC_ and VITE_ prefixes for compatibility
BUILD_ARGS=""

# API URL - Required (support both prefixes)
if [ -n "$NEXT_PUBLIC_API_URL" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL"
elif [ -n "$VITE_API_URL" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_API_URL=$VITE_API_URL"
fi

# STACK_PROJECT_ID - Optional (support both prefixes)
if [ -n "$NEXT_PUBLIC_STACK_PROJECT_ID" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_STACK_PROJECT_ID=$NEXT_PUBLIC_STACK_PROJECT_ID"
elif [ -n "$VITE_STACK_PROJECT_ID" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_STACK_PROJECT_ID=$VITE_STACK_PROJECT_ID"
fi

# STACK_PUBLISHABLE_CLIENT_KEY - Optional (support both prefixes)
if [ -n "$NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=$NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY"
elif [ -n "$VITE_STACK_PUBLISHABLE_CLIENT_KEY" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=$VITE_STACK_PUBLISHABLE_CLIENT_KEY"
fi

# Build the Docker image with build args
docker build $BUILD_ARGS -f Dockerfile.frontend -t landingpage-frontend:latest .

