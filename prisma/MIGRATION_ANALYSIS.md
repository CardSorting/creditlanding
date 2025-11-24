# Database Migration Analysis & Consolidation Plan

**Date:** 2025-01-27  
**Status:** Analysis Complete - Consolidation Required

---

## 🔍 Critical Issues Identified

### 1. **Migration Dependency Order Problem** ⚠️ CRITICAL
- **Issue:** `20250120000000_add_avatar_marketplace` references `avatar_forge_requests` table
- **Problem:** `avatar_forge_requests` is created in `20251122141017_add_avatar_forge_requests` (later migration)
- **Impact:** Migration will fail with "relation does not exist" error
- **Fix Required:** Reorder migrations or create `avatar_forge_requests` before it's referenced

### 2. **Missing Tables in Migrations** ⚠️ CRITICAL
- **Tables in Prisma schema but NOT in migrations:**
  - `checkout_sessions` - Only created via service initialization code
  - `abandoned_carts` - Only created via service initialization code
- **Impact:** Schema drift, Prisma migrations won't match actual database state
- **Fix Required:** Add these tables to migrations

### 3. **Incomplete Consolidated Migration** ⚠️ HIGH
- **Missing from consolidated migration (`20250115000000`):**
  - `avatar_forge_requests` (created in `20251122141017`)
  - `avatar_listings` (created in `20250120000000`)
  - `avatar_purchases` (created in `20250120000000`)
  - `drop_generated_avatars` (created in `20250125000000`)
  - `credit_domain_events` (created in `20250115000001`)
  - `credit_audit_log` (created in `20250115000001`)
  - `drop_rarity_scores` (created in `20250116000000`)
  - `checkout_sessions` (missing entirely)
  - `abandoned_carts` (missing entirely)
- **Impact:** Consolidated migration doesn't represent complete schema state
- **Fix Required:** Update consolidated migration or create new complete migration

### 4. **Migration Date Inconsistency** ⚠️ MEDIUM
- **Issue:** `20251122141017_add_avatar_forge_requests` has date November 22, 2025
- **Problem:** Other migrations are from January 2025, suggesting incorrect naming
- **Impact:** Confusion about migration order, potential application issues
- **Fix Required:** Rename to correct chronological order (e.g., `20250127000000`)

### 5. **Index Conflicts** ⚠️ MEDIUM
- **Issue:** `20251122141017` drops indexes then recreates them
- **Problem:** Could cause issues if migration is run multiple times
- **Impact:** Potential migration failures on re-runs
- **Fix Required:** Use `IF NOT EXISTS` or `CREATE OR REPLACE` patterns

### 6. **Enum Conflicts** ⚠️ MEDIUM
- **Issue:** Consolidated migration creates enums, `20251122141017` drops some
- **Problem:** Inconsistent enum usage across migrations
- **Impact:** Potential type mismatches
- **Fix Required:** Standardize enum usage or remove unused enums

### 7. **Field Addition Order Issue** ⚠️ MEDIUM
- **Issue:** `add_avatar_attribution` migration adds fields to `avatar_forge_requests`
- **Problem:** Table created in `20251122141017`, fields added in separate migration
- **Impact:** Works but creates unnecessary migration steps
- **Fix Required:** Include attribution fields in table creation migration

---

## 📊 Current Migration State

### Migration Files (in chronological order):
1. `20250115000000_consolidated_schema` - Base schema (incomplete)
2. `20250115000001_credits_world_class_improvements` - Event store & audit log
3. `20250116000000_drop_system_performance_improvements` - Rarity scores & analytics
4. `20250120000000_add_avatar_marketplace` - Avatar listings/purchases (⚠️ references non-existent table)
5. `20250125000000_add_drop_trait_generation` - Trait generation system
6. `20251122141017_add_avatar_forge_requests` - Avatar forge table (⚠️ wrong date, creates referenced table)
7. `add_avatar_attribution` - Attribution fields (⚠️ no date prefix)

### Tables Status:

| Table | In Schema | In Migrations | Status |
|-------|-----------|---------------|--------|
| credit_wallets | ✅ | ✅ | OK |
| credit_transactions | ✅ | ✅ | OK |
| marketplace_listings | ✅ | ✅ | OK |
| design_set_purchases | ✅ | ✅ | OK |
| tags | ✅ | ✅ | OK |
| listing_tags | ✅ | ✅ | OK |
| user_designs | ✅ | ✅ | OK |
| drop_ownership | ✅ | ✅ | OK |
| drop_ownership_transfers | ✅ | ✅ | OK |
| drop_ownership_listings | ✅ | ✅ | OK |
| drop_ownership_activities | ✅ | ✅ | OK |
| drop_generated_avatars | ✅ | ✅ | OK |
| avatar_forge_requests | ✅ | ⚠️ | Wrong order |
| avatar_listings | ✅ | ⚠️ | Wrong order |
| avatar_purchases | ✅ | ⚠️ | Wrong order |
| checkout_sessions | ✅ | ❌ | Missing |
| abandoned_carts | ✅ | ❌ | Missing |
| credit_domain_events | ❌ | ✅ | Not in schema |
| credit_audit_log | ❌ | ✅ | Not in schema |
| drop_rarity_scores | ❌ | ✅ | Not in schema |

---

## 🎯 Consolidation Plan

### Phase 1: Fix Critical Issues

1. **Reorder Avatar Migrations**
   - Rename `20251122141017_add_avatar_forge_requests` → `20250119000000_add_avatar_forge_requests`
   - Rename `add_avatar_attribution` → `20250119000001_add_avatar_attribution`
   - Rename `20250120000000_add_avatar_marketplace` → `20250120000000_add_avatar_marketplace` (keep)

2. **Add Missing Tables**
   - Create migration for `checkout_sessions` table
   - Create migration for `abandoned_carts` table

3. **Update Prisma Schema**
   - Add `credit_domain_events` model (if needed)
   - Add `credit_audit_log` model (if needed)
   - Add `drop_rarity_scores` model (if needed)

### Phase 2: Create Complete Consolidated Migration

Create new consolidated migration that includes:
- All tables from current migrations
- All indexes
- All constraints
- All functions
- All views
- All materialized views
- Proper dependency order

### Phase 3: Clean Up

- Remove redundant migrations (keep consolidated)
- Update migration documentation
- Verify schema matches migrations

---

## ✅ Recommended Actions

1. **Immediate:** Fix migration order (avatar_forge_requests before avatar_marketplace)
2. **High Priority:** Add checkout_sessions and abandoned_carts to migrations
3. **High Priority:** Create complete consolidated migration
4. **Medium Priority:** Update Prisma schema to match all migrations
5. **Low Priority:** Clean up redundant migrations

---

## 📝 Notes

- Service initialization code creates tables dynamically - this should be migrated to Prisma migrations
- Some tables exist in migrations but not in schema (event store, audit log, rarity scores) - decide if these should be in schema
- Migration naming convention should be consistent: `YYYYMMDDHHMMSS_description`

