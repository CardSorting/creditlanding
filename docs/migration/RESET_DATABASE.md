# Database Reset Guide: System Separation Strategy

## Overview

This guide explains how to reset the database to implement the new marketplace/drops system separation strategy.

## Migration Structure

### Current Migrations
- `20251121012543_init/` - Initial schema (legacy, will be replaced)
- `20250101000000_consolidated_system_separation/` - **NEW** Consolidated migration with all features

### Removed Legacy Files
- `add_drop_scheduling/` - Merged into consolidated migration
- `add_drop_metadata_fields.sql` - Merged into consolidated migration
- `apply_improvements.sql` - Merged into consolidated migration

## Reset Database (Development)

### Option 1: Full Reset (Recommended for Development)

```bash
# WARNING: This will DELETE ALL DATA
npx prisma migrate reset --force
```

This will:
1. Drop the database
2. Recreate it
3. Apply all migrations from scratch
4. Run seed scripts (if any)

### Option 2: Manual Reset

```bash
# 1. Drop and recreate database
psql $DATABASE_URL -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# 2. Apply migrations
npx prisma migrate deploy

# 3. Generate Prisma Client
npx prisma generate
```

### Option 3: Keep Data, Apply New Migration

If you want to keep existing data:

```bash
# Apply the consolidated migration
npx prisma migrate deploy

# Or in development
npx prisma migrate dev --name consolidated_system_separation
```

## What the Consolidated Migration Includes

### Core Tables
- `credit_wallets` - User credit balances
- `credit_transactions` - Transaction ledger
- `marketplace_listings` - **Both marketplace and drops** (separated by `is_drop` flag)
- `design_set_purchases` - Purchase records
- `user_designs` - User-created designs
- `tags` - Marketplace tags
- `listing_tags` - Listing-tag associations

### Drop Fields (NFT-Style System)
- `is_drop` - Boolean flag to separate systems
- `drop_start_time` - When drop goes live
- `drop_end_time` - When drop ends (optional)
- `drop_status` - Calculated status (upcoming/live/ended)
- `drop_teaser` - Preview text
- `drop_collection_name` - Collection grouping
- `drop_rarity` - Rarity tier
- `drop_traits` - JSONB traits array

### Indexes
- Marketplace indexes (status, seller, date, popularity)
- Drop-specific indexes (upcoming, live, collection, rarity)
- Composite indexes for performance

### Constraints
- Drop validation (start time required, end after start)
- Partial unique indexes (one active listing per design set)
- Idempotency protection

## Verification

After reset, verify the schema:

```bash
# Check migration status
npx prisma migrate status

# Verify schema matches Prisma
npx prisma db pull

# Generate client
npx prisma generate
```

## Production Deployment

**DO NOT USE `migrate reset` IN PRODUCTION**

Instead:

```bash
# 1. Backup database first!
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# 2. Apply migrations
npx prisma migrate deploy

# 3. Verify
npx prisma migrate status
```

## Rollback

If you need to rollback:

```bash
# Restore from backup
psql $DATABASE_URL < backup_YYYYMMDD.sql
```

## System Separation Benefits

After reset, you'll have:

1. **Clean Schema**: Single consolidated migration
2. **System Separation**: Marketplace and drops share table but operate independently
3. **NFT Metadata**: Full support for collections, rarity, traits
4. **Optimized Indexes**: Fast queries for both systems
5. **No Legacy Code**: All migrations consolidated

## Next Steps

1. Reset database (development only)
2. Run `npx prisma generate` to update client
3. Test marketplace functionality
4. Test drops functionality
5. Verify NFT metadata fields work

