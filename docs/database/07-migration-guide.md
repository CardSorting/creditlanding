# Migration Guide

## How to Apply Database Migrations

This guide explains how to apply all database migrations safely.

**Last Updated:** 2025-01-15

---

## 📋 Migration Files

All migrations are in `prisma/migrations/` directory:

1. `20250101000004_fix_active_listing_constraint` - Fix unique constraint
2. `20250101000005_performance_indexes` - Performance indexes
3. `20250101000006_advanced_features` - Full-text search & materialized views
4. `20250101000007_enum_migration_preparation` - Enum validation
5. `20250101000008_database_functions` - Core database functions
6. `20250101000009_helper_views` - Helper views
7. `20250101000010_schema_consistency` - Additional constraints
8. `20250101000011_additional_functions` - Additional functions
9. `20250101000012_view_optimization` - View optimization
10. `20250101000013_enum_migration_implementation` - Enum migration

---

## 🚀 Quick Start

### Apply All Migrations

```bash
# Using Prisma Migrate
npx prisma migrate deploy

# Or for development
npx prisma migrate dev
```

### Manual Application

```bash
# Apply migrations in order
psql $DATABASE_URL -f prisma/migrations/20250101000004_fix_active_listing_constraint/migration.sql
psql $DATABASE_URL -f prisma/migrations/20250101000005_performance_indexes/migration.sql
# ... continue for all migrations
```

---

## ✅ Pre-Migration Checklist

Before applying migrations:

- [ ] **Backup Database**
  ```bash
  pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
  ```

- [ ] **Review Migrations**
  - Read migration files
  - Understand changes
  - Check for breaking changes

- [ ] **Check Prerequisites**
  - PostgreSQL version >= 12
  - Required extensions available
  - Sufficient disk space

- [ ] **Test Environment**
  - Apply to test database first
  - Verify all migrations succeed
  - Test application functionality

- [ ] **Schedule Maintenance Window**
  - Some migrations may lock tables
  - Plan for downtime if needed

---

## 📝 Migration Details

### Migration 1: Fix Active Listing Constraint

**File:** `20250101000004_fix_active_listing_constraint/migration.sql`

**Changes:**
- Updates unique constraint to include `seller_id`
- Allows different sellers to list same design set
- Prevents same seller from multiple active listings

**Impact:** Low - Index recreation only

**Downtime:** None (uses `IF NOT EXISTS`)

---

### Migration 2: Performance Indexes

**File:** `20250101000005_performance_indexes/migration.sql`

**Changes:**
- Adds 15+ composite indexes
- Optimizes common query patterns

**Impact:** Medium - Index creation may take time

**Downtime:** Minimal - Indexes created concurrently where possible

**Estimated Time:** 1-5 minutes (depends on table size)

---

### Migration 3: Advanced Features

**File:** `20250101000006_advanced_features/migration.sql`

**Changes:**
- Adds GIN indexes for full-text search
- Creates materialized views
- Adds refresh function

**Impact:** Medium - Index and view creation

**Downtime:** Minimal - Concurrent operations

**Estimated Time:** 2-10 minutes

**Post-Migration:**
```sql
-- Refresh materialized views
SELECT refresh_all_analytics_views();
```

---

### Migration 4: Enum Migration Preparation

**File:** `20250101000007_enum_migration_preparation/migration.sql`

**Changes:**
- Adds check constraints for enum validation
- Validates data before enum migration

**Impact:** Low - Constraint addition only

**Downtime:** None

**Validation:**
```sql
-- Check for invalid values
SELECT enum_migration_status();
```

---

### Migration 5: Database Functions

**File:** `20250101000008_database_functions/migration.sql`

**Changes:**
- Creates 10+ database functions
- Centralizes common operations

**Impact:** Low - Function creation only

**Downtime:** None

**Verification:**
```sql
-- Check functions created
SELECT proname FROM pg_proc 
WHERE proname LIKE 'user_%' OR proname LIKE 'get_%';
```

---

### Migration 6: Helper Views

**File:** `20250101000009_helper_views/migration.sql`

**Changes:**
- Creates 6 helper views
- Simplifies common queries

**Impact:** Low - View creation only

**Downtime:** None

**Verification:**
```sql
-- Check views created
SELECT viewname FROM pg_views 
WHERE schemaname = 'public' AND viewname LIKE 'v_%';
```

---

### Migration 7: Schema Consistency

**File:** `20250101000010_schema_consistency/migration.sql`

**Changes:**
- Adds check constraints
- Improves data integrity

**Impact:** Low - Constraint addition

**Downtime:** None

**Note:** May fail if existing data violates constraints

---

### Migration 8: Additional Functions

**File:** `20250101000011_additional_functions/migration.sql`

**Changes:**
- Adds 8+ additional functions
- Expands function coverage

**Impact:** Low - Function creation only

**Downtime:** None

---

### Migration 9: View Optimization

**File:** `20250101000012_view_optimization/migration.sql`

**Changes:**
- Adds indexes on materialized views
- Creates monitoring views

**Impact:** Low - Index and view creation

**Downtime:** Minimal

**Setup:**
```sql
-- Enable pg_stat_statements (if not enabled)
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

---

### Migration 10: Enum Migration

**File:** `20250101000013_enum_migration_implementation/migration.sql`

**Changes:**
- Creates enum types
- Prepares for column migration

**Impact:** Low - Type creation only

**Downtime:** None

**Note:** Column migration is commented out - execute when ready

---

## 🔄 Migration Process

### Step 1: Backup

```bash
# Full backup
pg_dump $DATABASE_URL > backup_before_migration.sql

# Schema only backup
pg_dump $DATABASE_URL --schema-only > schema_backup.sql
```

### Step 2: Review

```bash
# Review migration files
cat prisma/migrations/*/migration.sql

# Check for potential issues
grep -i "DROP\|ALTER\|DELETE" prisma/migrations/*/migration.sql
```

### Step 3: Apply

```bash
# Using Prisma
npx prisma migrate deploy

# Or manually
for migration in prisma/migrations/*/migration.sql; do
  psql $DATABASE_URL -f "$migration"
done
```

### Step 4: Verify

```sql
-- Check indexes
SELECT indexname FROM pg_indexes 
WHERE schemaname = 'public';

-- Check functions
SELECT proname FROM pg_proc 
WHERE proname LIKE 'user_%' OR proname LIKE 'get_%';

-- Check views
SELECT viewname FROM pg_views 
WHERE schemaname = 'public';

-- Check constraints
SELECT conname FROM pg_constraint 
WHERE conrelid IN (
  SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace
);
```

### Step 5: Refresh Materialized Views

```sql
-- Refresh all views
SELECT refresh_all_analytics_views();

-- Verify refresh
SELECT * FROM mv_seller_performance LIMIT 1;
```

---

## ⚠️ Troubleshooting

### Migration Fails

**Issue:** Migration fails with error

**Solution:**
1. Check error message
2. Review migration file
3. Fix data if constraint violation
4. Retry migration

**Example:**
```sql
-- If constraint violation, check data
SELECT * FROM marketplace_listings 
WHERE price_credits <= 0;

-- Fix data
UPDATE marketplace_listings 
SET price_credits = 10 
WHERE price_credits <= 0;

-- Retry migration
```

### Index Creation Slow

**Issue:** Index creation takes too long

**Solution:**
- Use `CONCURRENTLY` option (if supported)
- Create during low-traffic period
- Monitor progress

### Constraint Violation

**Issue:** Check constraint fails

**Solution:**
1. Identify violating data
2. Fix data
3. Retry migration

**Example:**
```sql
-- Find violating data
SELECT * FROM credit_wallets WHERE balance < 0;

-- Fix data
UPDATE credit_wallets SET balance = 0 WHERE balance < 0;
```

---

## 🔙 Rollback

### Rollback Strategy

**Option 1: Restore Backup**
```bash
# Restore from backup
psql $DATABASE_URL < backup_before_migration.sql
```

**Option 2: Reverse Migrations**
```sql
-- Drop functions
DROP FUNCTION IF EXISTS user_owns_design_set CASCADE;

-- Drop views
DROP VIEW IF EXISTS v_active_listings CASCADE;

-- Drop indexes
DROP INDEX IF EXISTS idx_marketplace_seller_status;

-- Drop constraints
ALTER TABLE credit_wallets 
DROP CONSTRAINT IF EXISTS chk_credit_wallets_balance_non_negative;
```

---

## 📊 Migration Monitoring

### Check Migration Status

```sql
-- Check applied migrations (Prisma)
SELECT * FROM _prisma_migrations;

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE schemaname = 'public';

-- Check functions
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname LIKE 'user_%';
```

### Monitor Performance

```sql
-- Check slow queries after migration
SELECT * FROM v_slow_queries LIMIT 10;

-- Check index usage
SELECT * FROM v_index_usage_stats 
WHERE usage_level = 'UNUSED';
```

---

## 📝 Best Practices

### Migration Best Practices

1. **Always Backup First**
   - Full database backup
   - Schema backup
   - Test restore process

2. **Test in Staging**
   - Apply to staging first
   - Verify functionality
   - Monitor performance

3. **Apply During Low Traffic**
   - Schedule maintenance window
   - Notify users
   - Monitor during migration

4. **Verify After Migration**
   - Check all objects created
   - Test application functionality
   - Monitor performance

5. **Document Changes**
   - Update documentation
   - Notify team
   - Record migration time

---

## 📚 Related Documentation

- [Schema Overview](./01-schema-overview.md) - Schema reference
- [Enum Migration](./08-enum-migration.md) - Enum migration guide
- [Monitoring & Maintenance](./09-monitoring-maintenance.md) - Maintenance guide

