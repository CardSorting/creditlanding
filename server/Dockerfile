# Backend Dockerfile for fly.io
# Multi-stage build optimized for caching and security
# Build context should be the project root directory

FROM node:20-alpine AS base

# Install build dependencies only when needed
FROM base AS deps
RUN apk add --no-cache \
    libc6-compat \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

WORKDIR /app

# Copy package files first for better layer caching
COPY package*.json ./
COPY prisma/schema.prisma ./prisma/
COPY server/tsconfig.json ./server/tsconfig.json

# Install dependencies with clean install for reproducible builds
# Separate production and dev dependencies for better caching
RUN npm ci --only=production --ignore-scripts && \
    npm cache clean --force

# Install dev dependencies for build (separate layer for better caching)
RUN npm ci --ignore-scripts && \
    npm cache clean --force

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY prisma ./prisma/
COPY server ./server/

# Generate Prisma Client (cached if schema unchanged)
# Ensure Prisma Client is generated before building TypeScript
RUN npx prisma generate --schema=./prisma/schema.prisma

# Verify Prisma Client was generated successfully
RUN test -d node_modules/.prisma/client || (echo "Prisma Client generation failed" && exit 1)

# Build TypeScript with source maps for production debugging
RUN npm run server:build

# Fix ES module imports (add .js extensions)
# The script is already included in server/ directory, so we can run it directly
RUN node server/scripts/fix-imports.cjs

# Production image - minimal and secure
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0 \
    NODE_OPTIONS="--enable-source-maps --max-old-space-size=384" \
    PRISMA_CLIENT_ENGINE_TYPE=binary

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nodejs && \
    mkdir -p /app && \
    chown -R nodejs:nodejs /app

# Copy only production dependencies and built files
# Note: Copy node_modules from builder (which has Prisma Client generated) instead of deps
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/server/dist ./server/dist
COPY --from=builder --chown=nodejs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./package.json

# Regenerate Prisma Client in production image to ensure proper ES module compatibility
# This needs to run as root before switching to nodejs user
# Use explicit schema path to avoid path resolution issues
RUN npx prisma generate --schema=./prisma/schema.prisma

# Verify Prisma Client exists before switching users
RUN test -d node_modules/.prisma/client || (echo "Prisma Client not found after generation" && exit 1)

# Switch to non-root user
USER nodejs

EXPOSE 3000

# Health check (optional, fly.io uses HTTP checks)
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Copy startup script
COPY --chown=nodejs:nodejs server/scripts/start.sh /app/start.sh
RUN chmod +x /app/start.sh

# Run database migrations and start server
# Using exec form for proper signal handling
CMD ["/app/start.sh"]
