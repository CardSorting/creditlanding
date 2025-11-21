# Migration Guide

## How to Apply Database Migrations

This guide explains how to apply all database migrations safely.

**Last Updated:** 2025-01-15

---

## 📋 Migration Files

All migrations are in `prisma/migrations/` directory:

1. `20250115000000_consolidated_schema` - Complete consolidated migration
   - Includes all tables, indexes, constraints, functions, views, and materialized views
   - Single migration representing the complete schema state
   - Idempotent (safe to run multiple times with IF NOT EXISTS checks)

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
# Apply consolidated migration
psql $DATABASE_URL -f prisma/migrations/20250115000000_consolidated_schema/migration.sql

# Refresh materialized views after migration
psql $DATABASE_URL -c "SELECT refresh_all_analytics_views();"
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

### Consolidated Migration

**File:** `20250115000000_consolidated_schema/migration.sql`

**Includes:**
- All database tables (Credits, Marketplace, Drops, User domains)
- All indexes (50+ indexes including composite, partial, and GIN indexes)
- All constraints (check constraints, unique constraints, foreign keys)
- All database functions (18+ functions for common operations)
- All helper views (6 views for simplified queries)
- All materialized views (4 views for analytics)
- All monitoring views (4 views for performance monitoring)
- Enum types (prepared for future migration)

**Impact:** Complete schema setup

**Downtime:** Minimal - Uses `IF NOT EXISTS` checks for idempotency

**Estimated Time:** 5-15 minutes (depends on database size)

**Post-Migration:**
```sql
-- Refresh materialized views
SELECT refresh_all_analytics_views();

-- Verify functions
SELECT proname FROM pg_proc 
WHERE proname LIKE 'user_%' OR proname LIKE 'get_%' OR proname LIKE 'can_%';

-- Verify views
SELECT viewname FROM pg_views 
WHERE schemaname = 'public' AND viewname LIKE 'v_%';

-- Verify materialized views
SELECT matviewname FROM pg_matviews 
WHERE schemaname = 'public';
```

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
psql $DATABASE_URL -f prisma/migrations/20250115000000_consolidated_schema/migration.sql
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

