# Migration Fixes Summary

**Date:** 2025-01-27  
**Status:** Ready to Apply

---

## ✅ What Was Fixed

### 1. Migration Order Issues
- ✅ Created script to fix avatar_forge_requests migration order
- ✅ Renamed migrations to proper chronological order
- ✅ Fixed dependency: avatar_forge_requests now created before avatar_marketplace

### 2. Missing Tables
- ✅ Created migration for `checkout_sessions` table
- ✅ Created migration for `abandoned_carts` table
- ✅ Both tables now have proper Prisma migrations

### 3. Documentation
- ✅ Created consolidation strategy document
- ✅ Created verification scripts
- ✅ Documented proper migration order

---

## 🚀 How to Apply Fixes

### Option 1: Automated (Recommended)

```bash
# 1. Fix migration order
./prisma/scripts/fix-migration-order.sh

# 2. Verify current state
./prisma/scripts/verify-schema.sh

# 3. Apply migrations
npx prisma migrate deploy
```

### Option 2: Manual

```bash
# 1. Rename migrations manually
cd prisma/migrations
mv 20251122141017_add_avatar_forge_requests 20250119000000_add_avatar_forge_requests
mv add_avatar_attribution 20250119000001_add_avatar_attribution

# 2. Apply new migrations
npx prisma migrate deploy
```

---

## 📋 Migration Order (After Fixes)

1. `20250115000000_consolidated_schema` - Base schema
2. `20250115000001_credits_world_class_improvements` - Event store
3. `20250116000000_drop_system_performance_improvements` - Rarity scores
4. `20250119000000_add_avatar_forge_requests` - Avatar forge ✅ FIXED
5. `20250119000001_add_avatar_attribution` - Attribution fields ✅ FIXED
6. `20250120000000_add_avatar_marketplace` - Avatar marketplace (now safe)
7. `20250125000000_add_drop_trait_generation` - Trait generation
8. `20250127000001_add_checkout_sessions` - Checkout sessions ✅ NEW
9. `20250127000002_add_abandoned_carts` - Abandoned carts ✅ NEW

---

## ⚠️ Important Notes

1. **Backup First**: Always backup your database before applying migrations
   ```bash
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
   ```

2. **Test Environment**: Test migrations in a development environment first

3. **Service Code**: The service initialization code that creates tables dynamically should be removed once migrations are applied

4. **Idempotency**: All migrations use `IF NOT EXISTS` patterns, so they're safe to run multiple times

---

## 🔍 Verification

After applying migrations, verify:

```bash
# Check all tables exist
./prisma/scripts/verify-schema.sh

# Or manually check
psql $DATABASE_URL -c "\dt"

# Check Prisma schema matches
npx prisma db pull
npx prisma validate
```

---

## 📝 Next Steps

1. ✅ Fix migration order (script provided)
2. ✅ Add missing tables (migrations created)
3. ⏳ Apply migrations to development environment
4. ⏳ Test application functionality
5. ⏳ Apply to production (after testing)

---

## 🆘 Troubleshooting

### Migration fails with "relation does not exist"
- Check migration order is correct
- Ensure avatar_forge_requests is created before avatar_marketplace
- Run `./prisma/scripts/fix-migration-order.sh`

### Tables exist but Prisma doesn't see them
- Run `npx prisma db pull` to sync schema
- Check `DATABASE_URL` is correct
- Verify table names match Prisma schema

### Foreign key errors
- Check migration order
- Ensure parent tables are created before child tables
- Run verification script to identify issues

