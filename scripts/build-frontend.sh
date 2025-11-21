#!/bin/bash
# Build script for frontend that passes Fly.io secrets as build args
# This script is used by Fly.io during deployment

set -e

# Build arguments from environment variables (Fly.io secrets)
BUILD_ARGS=""

# VITE_API_URL - Required
if [ -n "$VITE_API_URL" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg VITE_API_URL=$VITE_API_URL"
fi

# VITE_APP_VERSION - Optional
if [ -n "$VITE_APP_VERSION" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg VITE_APP_VERSION=$VITE_APP_VERSION"
fi

# VITE_APP_NAME - Optional
if [ -n "$VITE_APP_NAME" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg VITE_APP_NAME=$VITE_APP_NAME"
fi

# VITE_STACK_PROJECT_ID - Optional
if [ -n "$VITE_STACK_PROJECT_ID" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg VITE_STACK_PROJECT_ID=$VITE_STACK_PROJECT_ID"
fi

# VITE_STACK_PUBLISHABLE_CLIENT_KEY - Optional
if [ -n "$VITE_STACK_PUBLISHABLE_CLIENT_KEY" ]; then
  BUILD_ARGS="$BUILD_ARGS --build-arg VITE_STACK_PUBLISHABLE_CLIENT_KEY=$VITE_STACK_PUBLISHABLE_CLIENT_KEY"
fi

# Build the Docker image with build args
docker build $BUILD_ARGS -f Dockerfile.frontend -t landingpage-frontend:latest .

