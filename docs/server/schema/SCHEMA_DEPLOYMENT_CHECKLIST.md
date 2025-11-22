# Prisma Schema Deployment Checklist

**Version:** 2.0 (Enhanced)  
**Date:** November 20, 2025  
**Status:** ✅ Ready for Deployment

---

## 📋 Pre-Deployment Checklist

### 1. Schema Validation ✅ COMPLETED
- [x] Schema syntax validated (`npx prisma validate`)
- [x] Schema formatted (`npx prisma format`)
- [x] No linter errors
- [x] Preview features updated (fullTextSearchPostgres)
- [x] All documentation complete

### 2. Review Changes
- [ ] Read `PRISMA_SCHEMA_UPGRADE_SUMMARY.md`
- [ ] Review `docs/server/SCHEMA_IMPROVEMENTS_2025.md`
- [ ] Understand soft delete pattern
- [ ] Review index strategy
- [ ] Check before/after comparison

### 3. Backup Current State
```bash
# Backup current database schema
pg_dump $DATABASE_URL --schema-only > backup_schema_$(date +%Y%m%d).sql

# Backup Prisma schema (just in case)
cp prisma/schema.prisma prisma/schema.prisma.backup
```
- [ ] Database schema backed up
- [ ] Prisma schema backed up

### 4. Development Testing
```bash
# Generate migration
npx prisma migrate dev --name schema_improvements_v2 --create-only

# Review generated SQL
cat prisma/migrations/*/migration.sql

# Apply to dev database
npx prisma migrate dev

# Regenerate client
npx prisma generate

# Run test suite
npm test
```
- [ ] Migration generated
- [ ] SQL reviewed
- [ ] Applied to dev database
- [ ] Prisma Client regenerated
- [ ] Tests pass

---

## 🧪 Testing Checklist

### Database Tests
```sql
-- Verify new columns exist
SELECT table_name, column_name 
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (
    (table_name = 'credit_wallets' AND column_name = 'created_at')
    OR (table_name = 'marketplace_listings' AND column_name = 'deleted_at')
    OR (table_name = 'user_designs' AND column_name = 'deleted_at')
  );

-- Verify indexes created
SELECT tablename, indexname 
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname IN (
    'idx_credit_tx_listing',
    'idx_credit_tx_type_date',
    'idx_marketplace_status_date',
    'idx_marketplace_popular',
    'idx_design_purchases_seller',
    'idx_design_purchases_ownership',
    'idx_user_designs_gallery'
  );
```
- [ ] New columns exist
- [ ] New indexes exist
- [ ] Partial unique indexes created

### Application Tests

#### Test 1: Soft Delete
```typescript
// Create a listing
const listing = await prisma.marketplaceListing.create({
  data: { /* ... */ }
});

// Soft delete
await prisma.marketplaceListing.update({
  where: { id: listing.id },
  data: { deletedAt: new Date() }
});

// Verify not in active query
const active = await prisma.marketplaceListing.findMany({
  where: { deletedAt: null }
});
expect(active.find(l => l.id === listing.id)).toBeUndefined();

// Restore
await prisma.marketplaceListing.update({
  where: { id: listing.id },
  data: { deletedAt: null }
});
```
- [ ] Soft delete works
- [ ] Filtering works
- [ ] Restore works

#### Test 2: Idempotency
```typescript
const idempotencyKey = `test:${Date.now()}`;
const purchaseData = {
  listingId: 'test-listing-id',
  buyerId: 'test-buyer',
  designSetId: 'test-set',
  sellerId: 'test-seller',
  creditsSpent: 100,
  idempotencyKey
};

// First purchase
const purchase1 = await prisma.designSetPurchase.create({
  data: purchaseData
});

// Duplicate attempt (should fail)
try {
  await prisma.designSetPurchase.create({
    data: purchaseData
  });
  fail('Should have thrown error');
} catch (error) {
  expect(error.code).toBe('P2002'); // Unique constraint violation
}
```
- [ ] Idempotency prevents duplicates
- [ ] Error handling correct

#### Test 3: Performance
```typescript
// Gallery query (should use idx_user_designs_gallery)
console.time('gallery');
const designs = await prisma.userDesign.findMany({
  where: {
    userId: 'test-user',
    deletedAt: null
  },
  orderBy: { createdAt: 'desc' },
  take: 20
});
console.timeEnd('gallery');

// Marketplace feed (should use idx_marketplace_status_date)
console.time('marketplace');
const listings = await prisma.marketplaceListing.findMany({
  where: {
    status: 'active',
    deletedAt: null
  },
  orderBy: { createdAt: 'desc' },
  take: 50
});
console.timeEnd('marketplace');
```
- [ ] Gallery query faster than before
- [ ] Marketplace query faster than before
- [ ] Check EXPLAIN ANALYZE shows index usage

---

## 🚀 Staging Deployment

### 1. Deploy Schema
```bash
# Deploy migration to staging
DATABASE_URL=$STAGING_DATABASE_URL npx prisma migrate deploy

# Verify deployment
DATABASE_URL=$STAGING_DATABASE_URL npx prisma migrate status
```
- [ ] Migration deployed
- [ ] No errors
- [ ] Schema in sync

### 2. Update Application Code
```typescript
// Update all delete operations to soft delete
// Before: await prisma.*.delete({ where: { id } })
// After: await prisma.*.update({ where: { id }, data: { deletedAt: new Date() } })

// Add deletedAt: null filter to all queries
// Before: await prisma.*.findMany({ where: { status: 'active' } })
// After: await prisma.*.findMany({ where: { status: 'active', deletedAt: null } })
```
- [ ] Soft delete implemented
- [ ] Query filters updated
- [ ] Idempotency keys added to purchases

### 3. Deploy Application
```bash
# Deploy updated application code
git add .
git commit -m "feat: implement prisma schema improvements v2"
git push staging

# Verify deployment
curl https://staging.yourapp.com/health
```
- [ ] Code deployed
- [ ] Application healthy
- [ ] No errors in logs

### 4. Smoke Tests
- [ ] Create a marketplace listing
- [ ] Purchase a design
- [ ] View user gallery
- [ ] Check transaction history
- [ ] Soft delete a listing
- [ ] Verify deleted listing not shown
- [ ] Restore deleted listing

---

## 📊 Monitoring Checklist

### Database Monitoring
```sql
-- Check index usage (run after 24 hours)
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
ORDER BY idx_scan DESC;

-- Check for unused indexes (idx_scan = 0)
SELECT indexname 
FROM pg_stat_user_indexes
WHERE schemaname = 'public' 
  AND idx_scan = 0
  AND indexname LIKE 'idx_%';

-- Check query performance
SELECT 
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
WHERE query LIKE '%marketplace_listings%'
  OR query LIKE '%user_designs%'
ORDER BY mean_exec_time DESC
LIMIT 10;
```
- [ ] New indexes being used (idx_scan > 0)
- [ ] No unused indexes
- [ ] Query times improved

### Application Monitoring
- [ ] Error rate normal (no spikes)
- [ ] Response times improved
- [ ] No new error types
- [ ] Database connection pool healthy
- [ ] No memory leaks

### Data Integrity
```sql
-- Check for orphaned records
SELECT COUNT(*) FROM credit_transactions ct
WHERE NOT EXISTS (
  SELECT 1 FROM credit_wallets cw 
  WHERE cw.user_id = ct.user_id
);

-- Should be 0 (foreign key enforced)

-- Check soft delete consistency
SELECT 
  COUNT(*) as total_listings,
  COUNT(*) FILTER (WHERE deleted_at IS NULL) as active,
  COUNT(*) FILTER (WHERE deleted_at IS NOT NULL) as deleted
FROM marketplace_listings;

-- Verify idempotency keys
SELECT COUNT(*), COUNT(DISTINCT idempotency_key)
FROM design_set_purchases
WHERE idempotency_key IS NOT NULL;
-- Both counts should match (no duplicates)
```
- [ ] No orphaned records
- [ ] Soft delete counts correct
- [ ] No duplicate idempotency keys

---

## 🎯 Production Deployment

### Pre-Production
- [ ] Staging deployed successfully
- [ ] Staging tests passing for 24+ hours
- [ ] Performance metrics collected
- [ ] Team reviewed changes
- [ ] Rollback plan documented

### Production Deployment
```bash
# 1. Announce maintenance (if needed)
# 2. Backup production database
pg_dump $PROD_DATABASE_URL > backup_prod_$(date +%Y%m%d_%H%M%S).sql

# 3. Deploy migration
DATABASE_URL=$PROD_DATABASE_URL npx prisma migrate deploy

# 4. Verify migration
DATABASE_URL=$PROD_DATABASE_URL npx prisma migrate status

# 5. Deploy application
git push production

# 6. Verify deployment
curl https://yourapp.com/health

# 7. Monitor logs
tail -f /var/log/app/error.log
```
- [ ] Backup created
- [ ] Migration deployed
- [ ] Application deployed
- [ ] Health check passing
- [ ] No errors in logs

### Post-Production
- [ ] Monitor for 1 hour actively
- [ ] Check error rates
- [ ] Verify performance improvements
- [ ] Run smoke tests
- [ ] Update status page
- [ ] Notify team of success

---

## 🔄 Rollback Plan

If issues occur:

### Step 1: Identify Issue
```bash
# Check logs
tail -f /var/log/app/error.log

# Check database
psql $DATABASE_URL
\dt -- List tables
\d+ marketplace_listings -- Check table structure
```

### Step 2: Quick Fix (If Possible)
```typescript
// Hotfix: Temporarily disable soft delete filtering
const listings = await prisma.marketplaceListing.findMany({
  where: {
    status: 'active'
    // Remove: deletedAt: null
  }
});
```

### Step 3: Rollback Application
```bash
# Rollback to previous version
git revert HEAD
git push production
```

### Step 4: Rollback Database (If Needed)
```bash
# Rollback one migration
npx prisma migrate resolve --rolled-back <migration-name>

# Or restore from backup
psql $DATABASE_URL < backup_prod_YYYYMMDD_HHMMSS.sql
```

### Step 5: Verify
- [ ] Application stable
- [ ] No errors
- [ ] Users can access site
- [ ] Data integrity maintained

---

## 📈 Success Criteria

After 24 hours, verify:

### Performance
- [ ] Gallery load time: 60%+ faster
- [ ] Marketplace feed: 60%+ faster
- [ ] Transaction queries: 70%+ faster
- [ ] Ownership checks: 75%+ faster

### Stability
- [ ] Error rate unchanged or improved
- [ ] No new error types
- [ ] Database CPU usage similar or lower
- [ ] Application response times improved

### Data Integrity
- [ ] No orphaned records
- [ ] No duplicate purchases
- [ ] Soft deletes working correctly
- [ ] All indexes being used

---

## 📝 Post-Deployment Tasks

### Immediate (Day 1)
- [ ] Document any issues encountered
- [ ] Update runbook with lessons learned
- [ ] Share metrics with team
- [ ] Celebrate success! 🎉

### Week 1
- [ ] Collect performance metrics
- [ ] Review index usage statistics
- [ ] Identify any unused indexes
- [ ] Document query patterns

### Month 1
- [ ] Review soft delete cleanup needs
- [ ] Plan enum migration (if desired)
- [ ] Consider additional optimizations
- [ ] Update team documentation

---

## 🎓 Team Training

### Developer Onboarding
- [ ] Share `SCHEMA_QUICK_REFERENCE.md`
- [ ] Explain soft delete pattern
- [ ] Review idempotency requirements
- [ ] Show common query patterns

### Documentation
- [ ] Update API documentation
- [ ] Update internal wiki
- [ ] Create video walkthrough (optional)
- [ ] Schedule team demo

---

## ✅ Final Sign-Off

**Deployment Lead:** _______________  
**Date:** _______________  
**Sign-off:** _______________

**Notes:**
_______________________________________________
_______________________________________________
_______________________________________________

---

## 📚 Reference Documents

- 📖 **Full Guide:** `docs/server/SCHEMA_IMPROVEMENTS_2025.md`
- 📚 **Quick Reference:** `docs/server/SCHEMA_QUICK_REFERENCE.md`
- 📊 **Before/After:** `docs/server/SCHEMA_BEFORE_AFTER.md`
- 📋 **Summary:** `PRISMA_SCHEMA_UPGRADE_SUMMARY.md`
- 🔧 **SQL Migration:** `prisma/migrations/apply_improvements.sql`

---

**Good luck with your deployment!** 🚀

*Remember: Test thoroughly, monitor closely, and have a rollback plan ready.*

