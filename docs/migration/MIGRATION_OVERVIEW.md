# Migration Overview: System Separation Strategy

## Current Migration State

### Active Migrations

1. **`20251121012543_init/`** (Legacy)
   - Initial schema creation
   - Basic tables: wallets, transactions, listings, purchases, designs, tags
   - **Status**: Will be replaced by consolidated migration

2. **`20250101000000_consolidated_system_separation/`** (NEW - Consolidated)
   - **Purpose**: Single migration containing all features
   - **Includes**:
     - All core tables (wallets, transactions, listings, purchases, designs, tags)
     - Drop scheduling fields (`is_drop`, `drop_start_time`, `drop_end_time`, `drop_status`, `drop_teaser`)
     - NFT-style metadata fields (`drop_collection_name`, `drop_rarity`, `drop_traits`)
     - All indexes (marketplace + drops)
     - All constraints and foreign keys
   - **Status**: Ready to apply

### Removed Legacy Migrations

The following ad-hoc migration files have been **removed** and consolidated:

- ❌ `add_drop_scheduling/migration.sql` - Merged into consolidated migration
- ❌ `add_drop_metadata_fields.sql` - Merged into consolidated migration  
- ❌ `apply_improvements.sql` - Merged into consolidated migration

## Migration Strategy

### Development: Fresh Start (Recommended)

For development, reset the database completely:

```bash
# WARNING: Deletes all data
npx prisma migrate reset --force
```

This will:
1. Drop all tables
2. Apply `20250101000000_consolidated_system_separation` migration
3. Create clean schema with system separation

### Production: Incremental Update

For production, apply the consolidated migration incrementally:

```bash
# 1. Backup first!
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# 2. Apply migration (handles existing columns gracefully)
npx prisma migrate deploy

# 3. Verify
npx prisma migrate status
```

## Schema Changes Summary

### New Fields Added

**Drop Scheduling** (already in some databases):
- `is_drop` BOOLEAN
- `drop_start_time` TIMESTAMPTZ(6)
- `drop_end_time` TIMESTAMPTZ(6)
- `drop_status` VARCHAR(20)
- `drop_teaser` TEXT

**NFT-Style Metadata** (NEW):
- `drop_collection_name` VARCHAR(255)
- `drop_rarity` VARCHAR(20)
- `drop_traits` JSONB

### New Indexes

**Drop-Specific Indexes**:
- `idx_marketplace_upcoming_drops` - Query upcoming drops
- `idx_marketplace_live_drops` - Query live drops
- `idx_marketplace_drop_status` - Filter by status
- `idx_marketplace_drop_collection` - Filter by collection
- `idx_marketplace_drop_rarity` - Filter by rarity
- `idx_marketplace_drop_collection_status` - Collection + status
- `idx_marketplace_drop_rarity_status` - Rarity + status

### Constraints

**Drop Validation**:
- `chk_drop_start_time_required` - Start time required if `is_drop = true`
- `chk_drop_time_order` - End time must be after start time

## System Separation

### How It Works

Both marketplace and drops use the same `marketplace_listings` table but are managed separately:

- **Marketplace Listings**: `is_drop = false` (or NULL)
  - Managed by `/api/v1/marketplace/*` endpoints
  - No scheduling, unlimited stock (unless specified)
  
- **Drops**: `is_drop = true`
  - Managed by `/api/v1/drops/*` endpoints
  - Scheduled releases with limited stock
  - NFT-style metadata (collection, rarity, traits)

### Benefits

1. **Data Consistency**: Single source of truth
2. **System Separation**: Independent APIs and logic
3. **Performance**: Optimized indexes for both systems
4. **Flexibility**: Can evolve systems independently

## Verification Checklist

After applying migrations:

- [ ] All tables created successfully
- [ ] Drop fields exist in `marketplace_listings`
- [ ] NFT metadata fields exist (`drop_collection_name`, `drop_rarity`, `drop_traits`)
- [ ] All indexes created
- [ ] Constraints applied
- [ ] Foreign keys working
- [ ] Prisma Client generated (`npx prisma generate`)
- [ ] Marketplace endpoints work
- [ ] Drops endpoints work

## Rollback Plan

If issues occur:

```bash
# Restore from backup
psql $DATABASE_URL < backup_YYYYMMDD.sql

# Or manually drop new columns
ALTER TABLE marketplace_listings DROP COLUMN IF EXISTS drop_collection_name;
ALTER TABLE marketplace_listings DROP COLUMN IF EXISTS drop_rarity;
ALTER TABLE marketplace_listings DROP COLUMN IF EXISTS drop_traits;
```

## Next Steps

1. Review consolidated migration
2. Backup database (production)
3. Apply migration
4. Verify schema
5. Test both systems
6. Update application code to use new fields

