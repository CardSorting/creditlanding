# Migration Guide: Raw SQL to Prisma

This guide helps you migrate existing raw SQL queries to Prisma's type-safe API.

## Overview

Your codebase currently uses raw SQL queries via `pg` Pool in these services:
- `marketplaceService.ts`
- `userDesignService.ts`

This guide shows you how to gradually migrate to Prisma while maintaining functionality.

## Migration Strategy

### 1. Parallel Operation (Recommended)

Keep both systems running side-by-side:
- Old code uses `pg` Pool
- New code uses Prisma
- Gradually migrate module by module

### 2. Big Bang (Not Recommended)

Replace all queries at once. **Risky for production systems.**

## Common Patterns

### Pattern 1: Simple SELECT

**Before (Raw SQL):**
```typescript
const pool = neonDatabase.getPool();
const result = await pool.query(
  'SELECT * FROM credit_wallets WHERE user_id = $1',
  [userId]
);
const wallet = result.rows[0];
```

**After (Prisma):**
```typescript
const wallet = await prisma.creditWallet.findUnique({
  where: { userId },
});
```

**After (Repository):**
```typescript
const wallet = await creditWalletRepository.getByUserId(userId);
```

### Pattern 2: SELECT with JOIN

**Before (Raw SQL):**
```typescript
const result = await pool.query(`
  SELECT l.*, COUNT(p.id) as purchase_count
  FROM marketplace_listings l
  LEFT JOIN design_set_purchases p ON p.listing_id = l.id
  WHERE l.status = $1
  GROUP BY l.id
  ORDER BY l.created_at DESC
  LIMIT $2 OFFSET $3
`, ['active', limit, offset]);
```

**After (Prisma):**
```typescript
const listings = await prisma.marketplaceListing.findMany({
  where: { status: 'active' },
  include: {
    purchases: {
      select: { id: true },
    },
  },
  orderBy: { createdAt: 'desc' },
  skip: offset,
  take: limit,
});

// Add purchase count
const listingsWithCount = listings.map(listing => ({
  ...listing,
  purchase_count: listing.purchases.length,
}));
```

### Pattern 3: INSERT

**Before (Raw SQL):**
```typescript
const result = await pool.query(`
  INSERT INTO credit_wallets (user_id, balance)
  VALUES ($1, $2)
  RETURNING *
`, [userId, 250]);
const wallet = result.rows[0];
```

**After (Prisma):**
```typescript
const wallet = await prisma.creditWallet.create({
  data: {
    userId,
    balance: 250,
  },
});
```

### Pattern 4: UPDATE

**Before (Raw SQL):**
```typescript
const result = await pool.query(`
  UPDATE credit_wallets
  SET balance = balance + $1, updated_at = NOW()
  WHERE user_id = $2
  RETURNING *
`, [amount, userId]);
```

**After (Prisma):**
```typescript
const wallet = await prisma.creditWallet.update({
  where: { userId },
  data: {
    balance: {
      increment: amount, // Atomic increment
    },
  },
});
```

### Pattern 5: DELETE

**Before (Raw SQL):**
```typescript
await pool.query(
  'DELETE FROM marketplace_listings WHERE id = $1',
  [listingId]
);
```

**After (Prisma):**
```typescript
await prisma.marketplaceListing.delete({
  where: { id: listingId },
});
```

### Pattern 6: Transactions

**Before (Raw SQL):**
```typescript
const client = await pool.connect();
try {
  await client.query('BEGIN');
  
  await client.query(
    'UPDATE credit_wallets SET balance = balance - $1 WHERE user_id = $2',
    [amount, userId]
  );
  
  await client.query(
    'INSERT INTO credit_transactions (user_id, amount, type) VALUES ($1, $2, $3)',
    [userId, -amount, 'purchase_debit']
  );
  
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

**After (Prisma):**
```typescript
await prisma.$transaction(async (tx) => {
  await tx.creditWallet.update({
    where: { userId },
    data: { balance: { decrement: amount } },
  });
  
  await tx.creditTransaction.create({
    data: {
      userId,
      amount: -amount,
      type: 'purchase_debit',
    },
  });
});
```

### Pattern 7: Bulk INSERT

**Before (Raw SQL):**
```typescript
const values = data.map((_, i) => 
  `($${i * 2 + 1}, $${i * 2 + 2})`
).join(', ');

const params = data.flatMap(d => [d.userId, d.amount]);

await pool.query(
  `INSERT INTO credit_transactions (user_id, amount) VALUES ${values}`,
  params
);
```

**After (Prisma):**
```typescript
await prisma.creditTransaction.createMany({
  data: data.map(d => ({
    userId: d.userId,
    amount: d.amount,
    type: 'credit_grant',
  })),
});
```

### Pattern 8: Aggregations

**Before (Raw SQL):**
```typescript
const result = await pool.query(`
  SELECT 
    COUNT(*) as total,
    SUM(balance) as total_balance,
    AVG(balance) as avg_balance
  FROM credit_wallets
`);
const stats = result.rows[0];
```

**After (Prisma):**
```typescript
const stats = await prisma.creditWallet.aggregate({
  _count: true,
  _sum: { balance: true },
  _avg: { balance: true },
});

// Format to match old structure
const result = {
  total: stats._count,
  total_balance: stats._sum.balance || 0,
  avg_balance: stats._avg.balance || 0,
};
```

### Pattern 9: Complex WHERE Conditions

**Before (Raw SQL):**
```typescript
const result = await pool.query(`
  SELECT * FROM marketplace_listings
  WHERE status = $1
    AND price_credits >= $2
    AND price_credits <= $3
    AND (title ILIKE $4 OR description ILIKE $4)
  ORDER BY created_at DESC
`, ['active', minPrice, maxPrice, `%${searchTerm}%`]);
```

**After (Prisma):**
```typescript
const listings = await prisma.marketplaceListing.findMany({
  where: {
    status: 'active',
    priceCredits: {
      gte: minPrice,
      lte: maxPrice,
    },
    OR: [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
    ],
  },
  orderBy: { createdAt: 'desc' },
});
```

### Pattern 10: Raw SQL (When Needed)

Some complex queries may still need raw SQL:

**Prisma Raw Query:**
```typescript
const result = await prisma.$queryRaw<Array<{ count: number }>>`
  SELECT COUNT(*) as count
  FROM marketplace_listings l
  INNER JOIN design_set_purchases p ON p.listing_id = l.id
  WHERE l.created_at > ${startDate}
  GROUP BY l.seller_id
  HAVING COUNT(p.id) > 10
`;
```

## Step-by-Step Migration

### Step 1: Set Up Repositories

Create a repository for each model you're migrating:

```typescript
// server/src/repositories/MarketplaceRepository.ts
export class MarketplaceRepository extends BaseRepository<
  'marketplaceListing',
  Prisma.MarketplaceListingWhereInput,
  Prisma.MarketplaceListingCreateInput,
  Prisma.MarketplaceListingUpdateInput
> {
  constructor() {
    super('marketplaceListing');
  }

  // Add custom methods
  async getActiveListings() {
    return this.findMany({
      where: { status: 'active' },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

### Step 2: Add Feature Flag

Use a flag to switch between old and new implementations:

```typescript
const USE_PRISMA = process.env.USE_PRISMA === 'true';

async function getWallet(userId: string) {
  if (USE_PRISMA) {
    return creditWalletRepository.getByUserId(userId);
  } else {
    const pool = neonDatabase.getPool();
    const result = await pool.query(
      'SELECT * FROM credit_wallets WHERE user_id = $1',
      [userId]
    );
    return result.rows[0];
  }
}
```

### Step 3: Write Tests

Test both implementations:

```typescript
describe('Wallet Operations', () => {
  test('should get wallet (Prisma)', async () => {
    const wallet = await creditWalletRepository.getByUserId('user123');
    expect(wallet).toBeDefined();
  });

  test('should get wallet (Raw SQL)', async () => {
    const pool = neonDatabase.getPool();
    const result = await pool.query(
      'SELECT * FROM credit_wallets WHERE user_id = $1',
      ['user123']
    );
    expect(result.rows[0]).toBeDefined();
  });
});
```

### Step 4: Migrate Gradually

1. Start with simple queries (no joins)
2. Test thoroughly
3. Deploy with feature flag disabled
4. Enable flag for small percentage of traffic
5. Monitor for errors
6. Gradually increase percentage
7. Remove old code once stable

### Step 5: Remove Old Code

Once fully migrated and stable:

```typescript
// Remove feature flag and old implementation
async function getWallet(userId: string) {
  return creditWalletRepository.getByUserId(userId);
}
```

## Field Mapping

Prisma uses camelCase, database uses snake_case:

```typescript
// Database column: user_id
// Prisma field: userId

// Database column: created_at
// Prisma field: createdAt

// Schema defines mapping:
model CreditWallet {
  userId String @map("user_id")
  createdAt DateTime @map("created_at")
}
```

## Error Handling Migration

**Before:**
```typescript
try {
  const result = await pool.query('SELECT ...');
} catch (error) {
  if (error.code === '23505') {
    throw new Error('Unique constraint violation');
  }
  throw error;
}
```

**After:**
```typescript
import { handlePrismaError } from '../utils/prismaErrors';

try {
  const result = await prisma.creditWallet.create({ data });
} catch (error) {
  throw handlePrismaError(error, 'CreditWallet');
  // Automatically handles error codes and returns proper error types
}
```

## Performance Considerations

### 1. N+1 Query Problem

**Bad:**
```typescript
const listings = await prisma.listing.findMany();
for (const listing of listings) {
  listing.purchases = await prisma.purchase.findMany({
    where: { listingId: listing.id },
  });
}
```

**Good:**
```typescript
const listings = await prisma.listing.findMany({
  include: { purchases: true },
});
```

### 2. Pagination

Always paginate large result sets:

```typescript
const { data, total, totalPages } = await repository.findManyPaginated({
  where: { status: 'active' },
  page: 1,
  pageSize: 20,
});
```

### 3. Select Specific Fields

Don't fetch unnecessary data:

```typescript
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    // Don't include large fields unless needed
  },
});
```

## Rollback Plan

If issues arise:

1. **Disable feature flag** immediately
2. **Monitor logs** for error patterns
3. **Fix issues** in Prisma implementation
4. **Test thoroughly** before re-enabling
5. **Keep old code** until migration is stable

## Checklist

- [ ] Schema matches existing database structure
- [ ] Repositories created for each model
- [ ] Feature flag implemented
- [ ] Tests written for both implementations
- [ ] Error handling migrated
- [ ] Performance tested (check query times)
- [ ] Rollback plan documented
- [ ] Team trained on Prisma
- [ ] Monitoring/alerts configured
- [ ] Old code removal scheduled

## Getting Help

- Review [Prisma Examples](../../server/src/services/prisma.example.ts)
- Check [Best Practices](./PRISMA_BEST_PRACTICES.md)
- Read [Prisma Docs](https://www.prisma.io/docs)
- Ask in team chat

## Next Steps

1. Choose a simple service to migrate first (e.g., read-only queries)
2. Create repository for that service
3. Implement feature flag
4. Test thoroughly
5. Deploy and monitor
6. Repeat for remaining services

---

**Remember:** Take it slow, test thoroughly, and always have a rollback plan!

