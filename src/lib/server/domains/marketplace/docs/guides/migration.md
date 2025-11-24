# Marketplace Service Migration Guide

Complete guide for migrating from `MarketplaceService` to specialized services.

## Overview

The marketplace domain has been refactored to use specialized services with clear responsibilities. This guide helps you migrate existing code.

## Migration Status: ✅ COMPLETE

All legacy code has been removed. The following methods are no longer available:

- ❌ `MarketplaceService.getListings()` - **REMOVED** → Use `ListingQueryService.getListings()`
- ❌ `MarketplaceService.createListing()` - **REMOVED** → Use `ListingService.createListing()`
- ❌ `MarketplaceService.purchaseListing()` - **REMOVED** → Use `PurchaseService.executePurchase()`
- ❌ `MarketplaceService.getWalletSummary()` - **REMOVED** → Use `WalletService.getWalletSummary()`
- ❌ `MarketplaceService.claimDailyCredits()` - **REMOVED** → Use `CreditService.claimDailyCredits()`

**Note:** `MarketplaceService.initializeTables()` is still available and used for database initialization.

## Detailed Migrations

### 1. Query Listings

**Before:**
```typescript
import { MarketplaceService } from '../../services/marketplaceService';

const listings = await MarketplaceService.getListings({
  status: 'active',
  sellerId: 'user-id',
  search: 'design',
});
// Returns: MarketplaceListingWithDesigns[]
```

**After:**
```typescript
import { ListingQueryService } from '../../services/listingQueryService';

const result = await ListingQueryService.getListings({
  status: 'active',
  sellerId: 'user-id',
  search: 'design',
  limit: 20,
  offset: 0,
});
// Returns: ListingQueryResult with pagination and performance metrics
// Access listings via: result.listings
```

**Key Changes:**
- Returns paginated result with metadata
- Includes `pagination` object with `total`, `limit`, `offset`, `hasMore`
- Includes optional `performance` metrics
- Better for large result sets

### 2. Create Listing

**Before:**
```typescript
import { MarketplaceService } from '../../services/marketplaceService';

const listing = await MarketplaceService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Listing',
  priceCredits: 100,
});
```

**After:**
```typescript
import { ListingService } from './services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Listing',
  priceCredits: 100,
});
```

**Key Changes:**
- Same interface, just different import
- Better error handling
- Uses transaction wrapper automatically

### 3. Purchase Listing

**Before:**
```typescript
import { MarketplaceService } from '../../services/marketplaceService';

const result = await MarketplaceService.purchaseListing(
  listingId,
  buyerId,
  idempotencyKey
);
```

**After:**
```typescript
import { PurchaseService } from './services/purchaseService';

const result = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);
```

**Key Changes:**
- Method name changed: `purchaseListing()` → `executePurchase()`
- Same return type and behavior
- Better separation of concerns

### 4. Get Wallet Summary

**Before:**
```typescript
import { MarketplaceService } from '../../services/marketplaceService';

const wallet = await MarketplaceService.getWalletSummary(userId);
```

**After:**
```typescript
import { WalletService } from './services/walletService';

const wallet = await WalletService.getWalletSummary(userId);
```

**Key Changes:**
- Same interface and return type
- Better organized with wallet operations

### 5. Claim Daily Credits

**Before:**
```typescript
import { MarketplaceService } from '../../services/marketplaceService';

const wallet = await MarketplaceService.claimDailyCredits(userId);
```

**After:**
```typescript
import { CreditService } from './services/creditService';
import { withTransaction } from './utils/database';

const wallet = await withTransaction(async (client) => {
  return await CreditService.claimDailyCredits(client, userId);
});
```

**Key Changes:**
- Requires transaction client
- Use `withTransaction()` wrapper for automatic transaction management
- Better error handling

## Common Patterns

### Pattern 1: Using Transactions

**Old Pattern:**
```typescript
const pool = neonDatabase.getPool();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // operations
  await client.query('COMMIT');
} catch {
  await client.query('ROLLBACK');
} finally {
  client.release();
}
```

**New Pattern:**
```typescript
import { withTransaction } from '../../utils/database';

await withTransaction(async (client) => {
  // operations
  // Transaction automatically committed or rolled back
});
```

### Pattern 2: Error Handling

**Old Pattern:**
```typescript
try {
  const result = await MarketplaceService.createListing(...);
} catch (error: any) {
  logger.error('Failed', { error: error?.message });
  throw new InternalServerError('Failed');
}
```

**New Pattern:**
```typescript
import { withServiceErrorHandling } from '../../utils/serviceHelpers';

const result = await withServiceErrorHandling(
  async () => await ListingService.createListing(...),
  { operation: 'create listing' }
);
```

### Pattern 3: Validation

**Old Pattern:**
```typescript
if (priceCredits < 10 || priceCredits > 100000) {
  throw new BadRequestError('Invalid price');
}
```

**New Pattern:**
```typescript
import { validatePrice } from '../../utils/validators';

validatePrice(priceCredits); // Throws BadRequestError if invalid
```

## Breaking Changes

### 1. Listing Query Return Type

**Before:** Returns `MarketplaceListingWithDesigns[]`

**After:** Returns `ListingQueryResult` with:
- `listings: MarketplaceListingWithDesigns[]`
- `pagination: { total, limit, offset, hasMore }`
- `performance?: { queryTimeMs, cacheHit }`

**Migration:**
```typescript
// Before
const listings = await MarketplaceService.getListings(...);

// After
const result = await ListingQueryService.getListings(...);
const listings = result.listings;
```

### 2. Credit Claim Requires Transaction

**Before:** `claimDailyCredits(userId)` - no transaction needed

**After:** `claimDailyCredits(client, userId)` - requires transaction client

**Migration:**
```typescript
// Before
const wallet = await MarketplaceService.claimDailyCredits(userId);

// After
const wallet = await withTransaction(async (client) => {
  return await CreditService.claimDailyCredits(client, userId);
});
```

## Testing Migration

### Step 1: Update Imports

```typescript
// Old
import { MarketplaceService } from './services/marketplaceService';

// New
import { ListingService } from './services/listingService';
import { ListingQueryService } from './services/listingQueryService';
import { PurchaseService } from './services/purchaseService';
import { WalletService } from './services/walletService';
import { CreditService } from './services/creditService';
```

### Step 2: Update Method Calls

Replace all `MarketplaceService.*` calls with specialized services.

### Step 3: Update Return Value Handling

For queries, update to handle `ListingQueryResult` instead of array.

### Step 4: Test

- Test all endpoints
- Verify pagination works correctly
- Check error handling
- Verify transactions work correctly

## Rollback Plan

If you need to rollback:

1. `MarketplaceService` methods are still available (deprecated but functional)
2. Keep old imports temporarily
3. Gradually migrate endpoints one at a time
4. Test each migration before moving to the next

## Support

- See [ARCHITECTURE.md](./ARCHITECTURE.md) for service responsibilities
- See [SERVICE_MATRIX.md](./SERVICE_MATRIX.md) for quick reference
- See [EXAMPLES.md](./EXAMPLES.md) for code examples

