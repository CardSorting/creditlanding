#!/bin/bash
# Fix Migration Order Script
# Fixes critical migration dependency issues by renaming migrations

set -e

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATIONS_DIR="$SCRIPT_DIR/../migrations"

echo "🔧 Fixing migration order..."

cd "$MIGRATIONS_DIR"

# Check if migrations exist
if [ ! -d "20251122141017_add_avatar_forge_requests" ]; then
  echo "⚠️  Migration 20251122141017_add_avatar_forge_requests not found"
  echo "   It may have already been renamed or doesn't exist"
else
  echo "📦 Renaming avatar_forge_requests migration..."
  mv 20251122141017_add_avatar_forge_requests 20250119000000_add_avatar_forge_requests
  echo "✅ Renamed to 20250119000000_add_avatar_forge_requests"
fi

if [ ! -d "add_avatar_attribution" ]; then
  echo "⚠️  Migration add_avatar_attribution not found"
  echo "   It may have already been renamed or doesn't exist"
else
  echo "📦 Renaming avatar_attribution migration..."
  mv add_avatar_attribution 20250119000001_add_avatar_attribution
  echo "✅ Renamed to 20250119000001_add_avatar_attribution"
fi

echo ""
echo "📋 Current migration order:"
ls -1 | sort | nl

echo ""
echo "✅ Migration order fixed!"
echo ""
echo "Next steps:"
echo "1. Review the migration order above"
echo "2. Run: npx prisma migrate dev --create-only (to test)"
echo "3. Apply migrations: npx prisma migrate deploy"

