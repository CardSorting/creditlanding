#!/bin/bash
# Schema Verification Script
# Verifies that database schema matches Prisma schema

set -e

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Load environment variables from .env file if it exists
if [ -f "$PROJECT_ROOT/.env" ]; then
  set -a
  source "$PROJECT_ROOT/.env"
  set +a
fi

# Also try loading from .env.local if it exists
if [ -f "$PROJECT_ROOT/.env.local" ]; then
  set -a
  source "$PROJECT_ROOT/.env.local"
  set +a
fi

if [ -z "$DATABASE_URL" ]; then
  echo "❌ ERROR: DATABASE_URL environment variable not set"
  echo "   Please set DATABASE_URL in your .env file or environment"
  echo "   Looking for .env file in: $PROJECT_ROOT"
  exit 1
fi

echo "🔍 Verifying database schema..."

# Check for missing tables
echo ""
echo "📊 Checking for missing tables..."

MISSING_TABLES=()

# Tables that should exist based on Prisma schema
REQUIRED_TABLES=(
  "credit_wallets"
  "credit_transactions"
  "marketplace_listings"
  "design_set_purchases"
  "tags"
  "listing_tags"
  "user_designs"
  "drop_ownership"
  "drop_ownership_transfers"
  "drop_ownership_listings"
  "drop_ownership_activities"
  "drop_generated_avatars"
  "avatar_forge_requests"
  "avatar_listings"
  "avatar_purchases"
  "checkout_sessions"
  "abandoned_carts"
)

for table in "${REQUIRED_TABLES[@]}"; do
  if psql "$DATABASE_URL" -tAc "SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='$table'" | grep -q 1; then
    echo "  ✅ $table"
  else
    echo "  ❌ $table (MISSING)"
    MISSING_TABLES+=("$table")
  fi
done

# Check for foreign key issues
echo ""
echo "🔗 Checking foreign key dependencies..."

FK_ISSUES=0

# Check avatar_listings -> avatar_forge_requests
if psql "$DATABASE_URL" -tAc "SELECT 1 FROM information_schema.table_constraints WHERE constraint_name LIKE '%avatar_listings%avatar_id%fkey'" | grep -q 1; then
  echo "  ✅ avatar_listings.avatar_id -> avatar_forge_requests.id"
else
  echo "  ❌ avatar_listings.avatar_id foreign key missing"
  FK_ISSUES=$((FK_ISSUES + 1))
fi

# Check abandoned_carts -> checkout_sessions
if psql "$DATABASE_URL" -tAc "SELECT 1 FROM information_schema.table_constraints WHERE constraint_name LIKE '%abandoned_carts%checkout_session_id%fkey'" | grep -q 1; then
  echo "  ✅ abandoned_carts.checkout_session_id -> checkout_sessions.id"
else
  echo "  ❌ abandoned_carts.checkout_session_id foreign key missing"
  FK_ISSUES=$((FK_ISSUES + 1))
fi

# Summary
echo ""
echo "📋 Summary:"
if [ ${#MISSING_TABLES[@]} -eq 0 ] && [ $FK_ISSUES -eq 0 ]; then
  echo "✅ All tables and foreign keys are present!"
  exit 0
else
  echo "❌ Issues found:"
  if [ ${#MISSING_TABLES[@]} -gt 0 ]; then
    echo "   Missing tables: ${MISSING_TABLES[*]}"
  fi
  if [ $FK_ISSUES -gt 0 ]; then
    echo "   Foreign key issues: $FK_ISSUES"
  fi
  exit 1
fi

