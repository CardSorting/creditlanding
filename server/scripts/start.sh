#!/bin/sh
set -e

echo "🚀 Starting backend server..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "⚠️  WARNING: DATABASE_URL is not set"
fi

# Run database migrations
echo "📦 Running database migrations..."
if npx prisma migrate deploy; then
  echo "✅ Migrations completed successfully"
else
  echo "⚠️  Migration failed, but continuing startup..."
  echo "   This may be expected if migrations are managed externally"
fi

# Verify Prisma Client exists
if [ ! -d "node_modules/.prisma/client" ]; then
  echo "❌ ERROR: Prisma Client not found. Generating..."
  npx prisma generate --schema=./prisma/schema.prisma || {
    echo "❌ Failed to generate Prisma Client"
    exit 1
  }
fi

# Start the server
echo "🌟 Starting Node.js server..."
exec node server/dist/src/index.js

