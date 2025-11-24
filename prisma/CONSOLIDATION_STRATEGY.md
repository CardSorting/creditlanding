# Database Migration Consolidation Strategy

**Date:** 2025-01-27  
**Approach:** Incremental fixes rather than single massive migration

---

## 🎯 Strategy Overview

Instead of creating one massive consolidated migration, we'll:
1. Fix critical dependency issues first
2. Add missing tables incrementally
3. Document proper migration order
4. Provide verification scripts

---

## 📋 Step-by-Step Fix Plan

### Step 1: Fix Avatar Forge Requests Order (CRITICAL)

**Issue:** `avatar_forge_requests` table is referenced before it's created

**Fix:** Rename migration to run before avatar marketplace

```bash
# Rename the migration to run earlier
mv prisma/migrations/20251122141017_add_avatar_forge_requests \
   prisma/migrations/20250119000000_add_avatar_forge_requests

# Rename attribution migration to run right after
mv prisma/migrations/add_avatar_attribution \
   prisma/migrations/20250119000001_add_avatar_attribution
```

### Step 2: Add Missing Tables

Create new migrations for tables missing from Prisma migrations:

1. **Checkout Sessions** - `20250127000001_add_checkout_sessions.sql`
2. **Abandoned Carts** - `20250127000002_add_abandoned_carts.sql`

### Step 3: Update Consolidated Migration

Update the consolidated migration to include:
- References to all new tables
- Proper dependency order
- All missing indexes

### Step 4: Verification

Create verification script to check:
- All tables exist
- All foreign keys are valid
- All indexes are created
- Schema matches Prisma schema

---

## 🔧 Implementation Files

See individual migration files in `prisma/migrations/` directory.

---

## ✅ Migration Order (Corrected)

1. `20250115000000_consolidated_schema` - Base schema
2. `20250115000001_credits_world_class_improvements` - Event store
3. `20250116000000_drop_system_performance_improvements` - Rarity scores
4. `20250119000000_add_avatar_forge_requests` - Avatar forge (FIXED ORDER)
5. `20250119000001_add_avatar_attribution` - Attribution fields
6. `20250120000000_add_avatar_marketplace` - Avatar marketplace (now safe)
7. `20250125000000_add_drop_trait_generation` - Trait generation
8. `20250127000001_add_checkout_sessions` - Checkout sessions (NEW)
9. `20250127000002_add_abandoned_carts` - Abandoned carts (NEW)

---

## 🚀 Quick Fix Commands

```bash
# 1. Fix migration order
cd prisma/migrations
mv 20251122141017_add_avatar_forge_requests 20250119000000_add_avatar_forge_requests
mv add_avatar_attribution 20250119000001_add_avatar_attribution

# 2. Create missing table migrations (see individual files)

# 3. Verify migration order
ls -1 | sort

# 4. Test migrations
npx prisma migrate dev --create-only
```

---

## 📝 Notes

- Keep migrations small and focused
- Each migration should be independently testable
- Use `IF NOT EXISTS` for idempotency
- Document breaking changes clearly

