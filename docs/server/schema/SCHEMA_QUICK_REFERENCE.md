# Prisma Schema Quick Reference

**Updated:** November 20, 2025

## 🚀 Quick Start

### Apply Improvements
```bash
# Option 1: Using Prisma Migrate (recommended)
npx prisma migrate dev --name schema_improvements

# Option 2: Apply SQL directly (if migration exists)
psql $DATABASE_URL -f prisma/migrations/apply_improvements.sql

# Regenerate Prisma Client
npx prisma generate
```

### Verify Schema
```bash
npx prisma validate
npx prisma db pull  # Introspect to verify changes
```

---

## 📊 Model Relationships

```
CreditWallet (1) ──< (Many) CreditTransaction
      │
      └── userId (PK)

MarketplaceListing (1) ──< (Many) DesignSetPurchase
      │
      ├── designSetId → UserDesign.designSetId (logical)
      └── sellerId → User (external)

DesignSetPurchase (Many) >── (1) MarketplaceListing
      │
      ├── buyerId → User (external)
      └── designSetId → UserDesign.designSetId (logical)

UserDesign (Many) ─┐
      │            │
      └── designSetId (groups variants)
```

---

## 🔑 Key Indexes

### CreditTransaction
- `idx_credit_tx_user` - User's transaction history (userId, createdAt DESC)
- `idx_credit_tx_type` - Filter by transaction type
- `idx_credit_tx_listing` - Transactions for a listing
- `idx_credit_tx_type_date` - Analytics queries (type, date)

### MarketplaceListing
- `idx_marketplace_status` - Filter by status
- `idx_marketplace_status_date` - Active listings feed (covering)
- `idx_marketplace_popular` - Leaderboard (status, sales)
- `idx_marketplace_seller` - Seller's listings
- `idx_marketplace_design_set` - Listings for design set
- `ux_active_listing_once` - One active listing per design (partial unique)

### DesignSetPurchase
- `idx_design_purchases_buyer` - Buyer's purchase history
- `idx_design_purchases_seller` - Seller's sales history
- `idx_design_purchases_ownership` - Access control check
- `ux_design_purchases_unique` - Prevent duplicate purchases (unique)
- `ux_purchases_idempotency` - Idempotency key uniqueness (partial unique)

### UserDesign
- `idx_user_designs_user_id` - User's designs
- `idx_user_designs_gallery` - Gallery view (covering: userId, date, variant)
- `idx_user_designs_set_id` - All variants in a set
- `idx_user_designs_active` - Active (non-deleted) designs

---

## 💡 Common Patterns

### Soft Delete

```typescript
// DELETE → Soft delete
await prisma.marketplaceListing.update({
  where: { id },
  data: { deletedAt: new Date() }
});

// Query active only
const active = await prisma.marketplaceListing.findMany({
  where: { deletedAt: null }
});

// Restore (undelete)
await prisma.marketplaceListing.update({
  where: { id },
  data: { deletedAt: null }
});
```

### Idempotent Purchases

```typescript
const idempotencyKey = `${buyerId}:${listingId}:${Date.now()}`;

try {
  const purchase = await prisma.designSetPurchase.create({
    data: {
      listingId,
      buyerId,
      designSetId,
      sellerId,
      creditsSpent,
      idempotencyKey
    }
  });
} catch (error) {
  if (error.code === 'P2002') {
    // Duplicate purchase prevented
    throw new Error('Already purchased');
  }
}
```

### Transaction with Wallet Update

```typescript
await prisma.$transaction(async (tx) => {
  // Deduct credits
  await tx.creditWallet.update({
    where: { userId: buyerId },
    data: { balance: { decrement: amount } }
  });

  // Record transaction
  await tx.creditTransaction.create({
    data: {
      userId: buyerId,
      amount: -amount,
      type: 'purchase_debit',
      relatedListingId,
      counterpartyId: sellerId,
      description: `Purchased: ${listingTitle}`
    }
  });

  // Create purchase record
  return tx.designSetPurchase.create({
    data: { /* ... */ }
  });
});
```

### Paginated Gallery Query

```typescript
// Optimized with covering index: idx_user_designs_gallery
const designs = await prisma.userDesign.findMany({
  where: {
    userId,
    deletedAt: null  // Filter soft-deleted
  },
  orderBy: { createdAt: 'desc' },
  take: 20,
  skip: page * 20,
  select: {
    id: true,
    name: true,
    imageDataUrl: true,
    variantType: true,
    createdAt: true
  }
});
```

### Active Marketplace Feed

```typescript
// Optimized with covering index: idx_marketplace_status_date
const listings = await prisma.marketplaceListing.findMany({
  where: {
    status: 'active',
    deletedAt: null
  },
  orderBy: { createdAt: 'desc' },
  take: 50
});
```

### Popular Listings (Leaderboard)

```typescript
// Optimized with: idx_marketplace_popular
const topSellers = await prisma.marketplaceListing.findMany({
  where: {
    status: 'active',
    deletedAt: null
  },
  orderBy: { totalSales: 'desc' },
  take: 10
});
```

### Check Ownership

```typescript
// Optimized with: idx_design_purchases_ownership
const hasPurchased = await prisma.designSetPurchase.findFirst({
  where: {
    buyerId,
    designSetId
  },
  select: { id: true }
});

return !!hasPurchased;
```

---

## ⚠️ Important Constraints

### Credit Wallet
- ✅ `balance >= 0` (enforced in app logic)
- ✅ One wallet per user (userId is PK)

### Credit Transaction
- ✅ `amount != 0` (no zero transactions)
- ✅ Immutable (never updated, only created)
- ✅ Must relate to valid wallet (cascades on delete)

### Marketplace Listing
- ✅ `priceCredits > 0 AND <= 10000` (enforced in app)
- ✅ Only one active listing per designSetId (partial unique)
- ✅ `title`: 3-255 characters (enforced in app)

### Design Set Purchase
- ✅ `creditsSpent > 0` (enforced in app)
- ✅ One purchase per (listing, buyer) pair (unique constraint)
- ✅ Idempotency key must be unique when provided (partial unique)
- ✅ Immutable (ledger record)

### User Design
- ✅ `name`: 1-255 characters (enforced in app)
- ✅ All designs in a set share same `designSetId`
- ✅ Variants (alpha/beta) distinguished by `variantType`

---

## 🛠️ Maintenance Queries

### Check Index Usage
```sql
-- Find unused indexes
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as scans,
  idx_tup_read as tuples_read
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan ASC, tablename;
```

### Soft Delete Cleanup
```sql
-- Find old soft-deleted records (>90 days)
SELECT COUNT(*) 
FROM marketplace_listings 
WHERE deleted_at < NOW() - INTERVAL '90 days';

-- Hard delete after retention period
DELETE FROM marketplace_listings 
WHERE deleted_at < NOW() - INTERVAL '90 days';
```

### Transaction Analytics
```sql
-- Credits flow summary
SELECT 
  type,
  COUNT(*) as transactions,
  SUM(amount) as total_credits,
  AVG(amount) as avg_amount
FROM credit_transactions
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY type
ORDER BY total_credits DESC;
```

### Marketplace Stats
```sql
-- Top sellers (by volume)
SELECT 
  seller_id,
  seller_handle,
  COUNT(*) as active_listings,
  SUM(total_sales) as total_sales
FROM marketplace_listings
WHERE status = 'active' AND deleted_at IS NULL
GROUP BY seller_id, seller_handle
ORDER BY total_sales DESC
LIMIT 20;
```

---

## 🔄 Migration Commands

### Generate Migration
```bash
npx prisma migrate dev --name add_feature
```

### Apply in Production
```bash
npx prisma migrate deploy
```

### Reset Development DB
```bash
npx prisma migrate reset  # WARNING: Deletes all data
```

### Create from Schema Changes
```bash
npx prisma db push  # Skip migrations (dev only)
```

---

## 📈 Performance Tips

### DO
- ✅ Use `select` to fetch only needed fields
- ✅ Use `include` sparingly (only when needed)
- ✅ Filter with indexed columns (status, userId, etc.)
- ✅ Use pagination (take/skip) for large result sets
- ✅ Batch operations with `createMany`, `updateMany`
- ✅ Use transactions for multi-step operations

### DON'T
- ❌ Fetch all columns when only need a few (`select: {}`)
- ❌ Deep nesting with `include` (N+1 queries)
- ❌ Filter on non-indexed columns in large tables
- ❌ Fetch without pagination (memory issues)
- ❌ Individual creates in loops (use `createMany`)
- ❌ Read-modify-write without transactions (race conditions)

---

## 🧪 Testing

### Unit Tests
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeEach(async () => {
  // Clean up test data
  await prisma.designSetPurchase.deleteMany();
  await prisma.marketplaceListing.deleteMany();
  await prisma.userDesign.deleteMany();
  await prisma.creditTransaction.deleteMany();
  await prisma.creditWallet.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
```

### Integration Tests
```typescript
// Test soft delete
const listing = await prisma.marketplaceListing.create({ /* ... */ });
await prisma.marketplaceListing.update({
  where: { id: listing.id },
  data: { deletedAt: new Date() }
});

const active = await prisma.marketplaceListing.findMany({
  where: { deletedAt: null }
});

expect(active).not.toContainEqual(
  expect.objectContaining({ id: listing.id })
);
```

---

## 📚 Resources

- [Full Documentation](./SCHEMA_IMPROVEMENTS_2025.md)
- [Prisma Docs](https://www.prisma.io/docs)
- [PostgreSQL Indexes](https://www.postgresql.org/docs/current/indexes.html)
- [Migration Guide](./PRISMA_MIGRATION_GUIDE.md)

---

**Need Help?**
- Check `docs/server/SCHEMA_IMPROVEMENTS_2025.md` for detailed explanations
- Run `npx prisma studio` to explore data visually
- Use `npx prisma validate` to check schema syntax

