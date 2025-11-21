# Marketplace Domain Examples

Practical examples for common marketplace operations.

## Table of Contents

1. [Listing Operations](#listing-operations)
2. [Purchase Operations](#purchase-operations)
3. [Wallet Operations](#wallet-operations)
4. [Query Operations](#query-operations)
5. [Error Handling](#error-handling)

---

## Listing Operations

### Create a Regular Listing

```typescript
import { ListingService } from '../../services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid-here',
  title: 'Premium Design Pack',
  description: 'A collection of premium designs',
  priceCredits: 100,
  sellerHandle: 'designer123',
  stockLimit: 50, // Limited stock
  tags: ['premium', 'modern', 'design'],
});
```

### Create a Drop Listing

```typescript
import { ListingService } from '../../services/listingService';

const dropListing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid-here',
  title: 'Limited Edition Drop',
  description: 'Exclusive limited edition collection',
  priceCredits: 200,
  isDrop: true,
  dropStartTime: new Date('2024-12-25T00:00:00Z'),
  dropEndTime: new Date('2024-12-31T23:59:59Z'),
  stockLimit: 100, // Required for drops
  dropTeaser: 'Coming soon!',
  collectionName: 'Winter Collection',
  rarity: 'rare',
  traits: [
    { trait_type: 'Background', value: 'Snow' },
    { trait_type: 'Style', value: 'Modern' },
  ],
  tags: ['drop', 'limited', 'winter'],
});
```

---

## Purchase Operations

### Purchase a Listing

```typescript
import { PurchaseService } from '../../services/purchaseService';

// Basic purchase
const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId
);

// With idempotency key (prevents duplicate purchases)
const purchaseWithIdempotency = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // UUID
);
```

### Validate Purchase Eligibility

```typescript
import { PurchaseService } from '../../services/purchaseService';
import { withTransaction } from './utils/database';

await withTransaction(async (client) => {
  // Validate before processing
  const listing = await PurchaseService.validatePurchase(
    client,
    listingId,
    buyerId
  );
  
  // Proceed with purchase if validation passes
  // ...
});
```

---

## Wallet Operations

### Get Wallet Summary

```typescript
import { WalletService } from '../../services/walletService';

const summary = await WalletService.getWalletSummary(userId);

console.log(`Balance: ${summary.balance}`);
console.log(`Transactions: ${summary.transactions.length}`);
console.log(`Purchases: ${summary.purchases.length}`);
console.log(`Listings: ${summary.myListings.length}`);
```

### Claim Daily Credits

```typescript
import { CreditService } from '../../services/creditService';
import { withTransaction } from './utils/database';

const wallet = await withTransaction(async (client) => {
  return await CreditService.claimDailyCredits(client, userId);
});

console.log(`New balance: ${wallet.balance}`);
```

### Adjust Credits (Internal Use)

```typescript
import { CreditService } from '../../services/creditService';
import { TRANSACTION_TYPE } from './constants';

await withTransaction(async (client) => {
  // Adjust balance and record transaction atomically
  const wallet = await CreditService.adjustBalanceWithTransaction(
    client,
    userId,
    100, // Add 100 credits
    {
      type: TRANSACTION_TYPE.CREDIT_GRANT,
      description: 'Bonus credits',
      relatedListingId: null,
      counterpartyId: null,
    }
  );
});
```

---

## Query Operations

### Query Listings with Filters

```typescript
import { ListingQueryService } from '../../services/listingQueryService';

// Basic query
const result = await ListingQueryService.getListings({
  status: 'active',
  limit: 20,
  offset: 0,
});

// Advanced query with filters
const filteredResult = await ListingQueryService.getListings({
  status: 'active',
  search: 'premium',
  tags: ['modern', 'design'],
  minPrice: 50,
  maxPrice: 500,
  sortBy: 'price',
  sortOrder: 'asc',
  limit: 50,
  offset: 0,
  buyerId: userId, // Include purchased status
});

console.log(`Found ${result.pagination.total} listings`);
console.log(`Query took ${result.performance?.queryTimeMs}ms`);
console.log(`Cache hit: ${result.performance?.cacheHit}`);
```

### Query with Cache Control

```typescript
import { ListingQueryService } from '../../services/listingQueryService';

// Disable cache for real-time data
const realTimeResult = await ListingQueryService.getListings({
  status: 'active',
  enableCache: false,
});

// Custom cache TTL
const cachedResult = await ListingQueryService.getListings({
  status: 'active',
  enableCache: true,
  cacheTTL: 600, // 10 minutes
});
```

### Get Single Listing

```typescript
import { ListingQueryService } from '../../services/listingQueryService';

const result = await ListingQueryService.getListingById(
  listingId,
  buyerId // Optional: include purchased status
);

const listing = result.listings[0];
if (!listing) {
  throw new Error('Listing not found');
}
```

---

## Error Handling

### Using Service Error Handling

```typescript
import { withServiceErrorHandling } from './utils/serviceHelpers';

const result = await withServiceErrorHandling(
  async () => {
    return await ListingService.createListing(sellerId, input);
  },
  { operation: 'create listing', sellerId }
);
```

### Handling Specific Errors

```typescript
import { BadRequestError, NotFoundError } from '../../../shared/errors';
import { PurchaseService } from './services/purchaseService';

try {
  const purchase = await PurchaseService.executePurchase(listingId, buyerId);
} catch (error) {
  if (error instanceof NotFoundError) {
    // Listing not found
    console.error('Listing does not exist');
  } else if (error instanceof BadRequestError) {
    // Invalid purchase (out of stock, insufficient credits, etc.)
    console.error(error.message);
  } else {
    // Unexpected error
    throw error;
  }
}
```

---

## Using Utilities

### Query Builder

```typescript
import { QueryBuilder } from '../../utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true) // optional
  .like('title', searchTerm, true); // optional

const whereClause = builder.buildWhere();
const params = builder.getParams();

// Use in query
const result = await client.query(
  `SELECT * FROM marketplace_listings ${whereClause}`,
  params
);
```

### Validators

```typescript
import { validatePrice, validateListingCreation } from '../../utils/validators';

// Validate before creating listing
try {
  validatePrice(priceCredits);
  validateListingCreation({
    designSetId,
    title,
    priceCredits,
  });
} catch (error) {
  if (error instanceof BadRequestError) {
    // Handle validation error
  }
}
```

### Database Transactions

```typescript
import { withTransaction } from '../../utils/database';

const result = await withTransaction(async (client) => {
  // All operations here are atomic
  const listing = await createListing(client);
  await associateTags(client, listing.id);
  return listing;
});

// Transaction automatically committed or rolled back
```

---

## Common Patterns

### Pagination Pattern

```typescript
import { ListingQueryService } from '../../services/listingQueryService';
import { PAGINATION } from './constants';

async function getAllListings() {
  let offset = 0;
  const limit = PAGINATION.DEFAULT_LIMIT;
  const allListings = [];

  while (true) {
    const result = await ListingQueryService.getListings({
      limit,
      offset,
    });

    allListings.push(...result.listings);

    if (!result.pagination.hasMore) {
      break;
    }

    offset += limit;
  }

  return allListings;
}
```

### Batch Operations

```typescript
import { withTransaction } from '../../utils/database';
import { CreditService } from './services/creditService';
import { TRANSACTION_TYPE } from './constants';

async function grantCreditsToUsers(userIds: string[], amount: number) {
  await withTransaction(async (client) => {
    for (const userId of userIds) {
      await CreditService.adjustBalanceWithTransaction(
        client,
        userId,
        amount,
        {
          type: TRANSACTION_TYPE.CREDIT_GRANT,
          description: 'Batch credit grant',
        }
      );
    }
  });
}
```

### Search with Tracking

```typescript
import { ListingQueryService } from '../../services/listingQueryService';
import { SearchQueryTrackingService } from './services/searchQueryTrackingService';

async function searchListings(query: string, userId?: string) {
  // Track search query (non-blocking)
  if (query.length >= 2) {
    SearchQueryTrackingService.trackQuery(query, userId).catch(console.error);
  }

  // Perform search
  const result = await ListingQueryService.getListings({
    search: query,
    limit: 20,
  });

  return result;
}
```

---

## Best Practices

1. **Always use transactions** for multi-step operations
2. **Use validators** before database operations
3. **Handle errors** appropriately (don't swallow them)
4. **Use pagination** for large result sets
5. **Enable caching** for frequently accessed data
6. **Use idempotency keys** for critical operations
7. **Track search queries** for analytics (non-blocking)

