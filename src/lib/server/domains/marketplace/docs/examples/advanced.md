# Advanced Marketplace Utilities - Examples

Practical examples for advanced utilities: query builders, batch operations, and service composition.

## Advanced Query Builder

### Complex Query with JOINs

```typescript
import { AdvancedQueryBuilder } from '../../utils/advancedQueryBuilder';

const builder = AdvancedQueryBuilder.create()
  .select([
    'ml.id',
    'ml.title',
    'ml.price_credits',
    'ml.status',
    'COALESCE(json_agg(ud.*), \'[]\') as designs',
    'COUNT(dsp.id) as purchase_count',
  ])
  .from('marketplace_listings', 'ml')
  .leftJoin('user_designs', 'ml.design_set_id = ud.design_set_id', 'ud')
  .leftJoin('design_set_purchases', 'ml.id = dsp.listing_id', 'dsp')
  .equals('ml.status', 'active')
  .gte('ml.price_credits', minPrice, true)
  .lte('ml.price_credits', maxPrice, true)
  .groupByColumns(['ml.id', 'ml.title', 'ml.price_credits', 'ml.status'])
  .orderByColumn('ml.created_at', 'DESC')
  .limit(20)
  .offset(0);

const { sql, params } = builder.build();
const result = await client.query(sql, params);
```

### Query with CTE (Common Table Expression)

```typescript
import { AdvancedQueryBuilder } from '../../utils/advancedQueryBuilder';

// First, create a CTE for popular listings
const popularListingsCte = `
  SELECT listing_id, COUNT(*) as purchase_count
  FROM design_set_purchases
  WHERE created_at > CURRENT_TIMESTAMP - INTERVAL '7 DAYS'
  GROUP BY listing_id
  HAVING COUNT(*) > 5
`;

const builder = AdvancedQueryBuilder.create()
  .withCte('popular_listings', popularListingsCte, [])
  .select(['ml.*', 'pl.purchase_count'])
  .from('marketplace_listings', 'ml')
  .innerJoin('popular_listings', 'ml.id = pl.listing_id', 'pl')
  .equals('ml.status', 'active')
  .orderByColumn('pl.purchase_count', 'DESC')
  .limit(10);

const { sql, params } = builder.build();
```

### Dynamic Filtering

```typescript
import { AdvancedQueryBuilder } from '../../utils/advancedQueryBuilder';

function buildListingQuery(filters: {
  status?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
}) {
  const builder = AdvancedQueryBuilder.create()
    .select(['ml.*'])
    .from('marketplace_listings', 'ml');

  // Add optional filters
  if (filters.status) {
    builder.equals('ml.status', filters.status);
  }
  if (filters.sellerId) {
    builder.equals('ml.seller_id', filters.sellerId);
  }
  if (filters.minPrice) {
    builder.gte('ml.price_credits', filters.minPrice);
  }
  if (filters.maxPrice) {
    builder.lte('ml.price_credits', filters.maxPrice);
  }
  if (filters.tags && filters.tags.length > 0) {
    builder.leftJoin('listing_tags', 'ml.id = lt.listing_id', 'lt');
    builder.in('lt.tag_id', filters.tags);
  }

  return builder.orderByColumn('ml.created_at', 'DESC').limit(20);
}
```

## Batch Operations

### Batch Create Listings

```typescript
import { batchInsert, executeBatch } from '../../utils/batchOperations';
import { withTransaction } from './utils/database';

async function createMultipleListings(listings: ListingInput[]) {
  return await withTransaction(async (client) => {
    // Validate all listings first
    for (const listing of listings) {
      validateListingCreation(listing);
    }

    // Batch insert listings
    const created = await batchInsert(
      client,
      'marketplace_listings',
      listings.map(l => ({
        design_set_id: l.designSetId,
        seller_id: l.sellerId,
        title: l.title,
        price_credits: l.priceCredits,
        status: 'active',
      })),
      {
        returning: 'RETURNING *',
      }
    );

    // Associate tags for each listing
    const tagOperations = created.map((listing, index) => ({
      item: { listingId: listing.id, tags: listings[index].tags },
      operation: async (client, item) => {
        return await TagService.associateTags(client, item.listingId, item.tags);
      },
    }));

    await executeBatch(tagOperations, {
      continueOnError: true, // Continue even if some tag associations fail
    });

    return created;
  });
}
```

### Batch Update Stock

```typescript
import { batchUpdate } from './utils/batchOperations';
import { withTransaction } from './utils/database';

async function updateStockLevels(updates: Array<{ listingId: string; stockAvailable: number }>) {
  return await withTransaction(async (client) => {
    return await batchUpdate(
      client,
      'marketplace_listings',
      updates.map(u => ({
        id: u.listingId,
        stock_available: u.stockAvailable,
        status: u.stockAvailable > 0 ? 'active' : 'sold_out',
      })),
      {
        whereColumn: 'id',
        updateColumns: ['stock_available', 'status'],
        returning: 'RETURNING *',
      }
    );
  });
}
```

### Process Listings in Parallel

```typescript
import { processInParallelBatches } from '../../utils/batchOperations';

async function enrichListingsWithDetails(listingIds: string[]) {
  const results = await processInParallelBatches(
    listingIds,
    async (listingId) => {
      // Fetch listing details
      const listing = await ListingQueryService.getListingById(listingId);
      
      // Fetch purchase count
      const purchases = await PurchaseService.getPurchaseCount(listingId);
      
      // Fetch tags
      const tags = await TagService.getListingTags(listingId);
      
      return {
        ...listing,
        purchaseCount: purchases,
        tags,
      };
    },
    {
      batchSize: 50,
      concurrency: 10, // Max 10 parallel requests
    }
  );

  // Separate successful and failed
  const successful = results.filter(r => !r.error).map(r => r.result);
  const failed = results.filter(r => r.error);

  return { successful, failed };
}
```

## Service Composition

### Create Listing with Tags and Cache

```typescript
import { composeServices } from '../../utils/serviceComposition';
import { ListingService } from './services/listingService';
import { TagService } from './services/tagService';
import { ListingCacheManager } from './cache/listingCacheManager';

async function createListingWithTags(sellerId: string, input: ListingInput, tags: string[]) {
  const result = await composeServices(
    // Step 1: Create listing
    async (client) => {
      return await ListingService.createListing(client, sellerId, input);
    },
    // Step 2: Associate tags
    async (client, listing) => {
      await TagService.associateTags(client, listing.id, tags);
      return listing;
    },
    // Step 3: Cache listing
    async (client, listing) => {
      await ListingCacheManager.cacheListing(client, listing);
      return listing;
    }
  );

  console.log(`Created listing in ${result.totalDuration}ms`);
  console.log(`Steps: ${result.steps.map(s => `${s.name} (${s.duration}ms)`).join(' -> ')}`);

  return result.result;
}
```

### Parallel Data Fetching

```typescript
import { parallelServices } from '../../utils/serviceComposition';
import { WalletService } from './services/walletService';
import { ListingQueryService } from './services/listingQueryService';
import { PurchaseService } from './services/purchaseService';

async function getDashboardData(userId: string) {
  return await parallelServices({
    wallet: async (client) => {
      return await WalletService.getWallet(client, userId);
    },
    myListings: async (client) => {
      const result = await ListingQueryService.getListings(
        { sellerId: userId },
        client
      );
      return result.listings;
    },
    purchases: async (client) => {
      return await PurchaseService.getUserPurchases(client, userId);
    },
    recentTransactions: async (client) => {
      return await TransactionService.getTransactions(client, userId, 10);
    },
  });
}

// Usage
const dashboard = await getDashboardData(userId);
// dashboard.wallet, dashboard.myListings, dashboard.purchases, dashboard.recentTransactions
```

### Retry with Exponential Backoff

```typescript
import { retryService } from '../../utils/serviceComposition';
import { PurchaseService } from './services/purchaseService';

async function purchaseWithRetry(listingId: string, buyerId: string) {
  const operation = retryService(
    async (client, input) => {
      return await PurchaseService.executePurchase(client, input.listingId, input.buyerId);
    },
    {
      maxRetries: 3,
      initialDelay: 100,
      backoffMultiplier: 2,
      retryableErrors: ['deadlock', 'timeout', 'connection'],
    }
  );

  return await operation(client, { listingId, buyerId });
}
```

### Cached Service Operations

```typescript
import { cachedService } from '../../utils/serviceComposition';
import { ListingQueryService } from './services/listingQueryService';

// Create a cached version of getListingById
const cachedGetListing = cachedService(
  async (client, listingId) => {
    const result = await ListingQueryService.getListingById(listingId, undefined, client);
    return result.listings[0];
  },
  {
    cacheKey: (listingId) => `listing:${listingId}`,
    ttl: 300000, // 5 minutes
  }
);

// First call hits database
const listing1 = await cachedGetListing(client, listingId);

// Second call uses cache
const listing2 = await cachedGetListing(client, listingId); // From cache
```

### Conditional Service Execution

```typescript
import { conditionalService } from '../../utils/serviceComposition';
import { ListingService } from './services/listingService';
import { DropService } from '../../drops/services/dropService';

const createListingOrDrop = conditionalService(
  async (input) => input.isDrop === true,
  // If drop: use DropService
  async (client, input) => {
    return await DropService.createDrop(client, input);
  },
  // If regular listing: use ListingService
  async (client, input) => {
    return await ListingService.createListing(client, input.sellerId, input);
  }
);

// Usage
const result = await createListingOrDrop(client, {
  isDrop: true,
  sellerId: userId,
  // ... other fields
});
```

### Timeout Protection

```typescript
import { timeoutService } from '../../utils/serviceComposition';
import { ListingQueryService } from './services/listingQueryService';

const queryWithTimeout = timeoutService(
  async (client, params) => {
    return await ListingQueryService.getListings(params, client);
  },
  5000 // 5 second timeout
);

try {
  const result = await queryWithTimeout(client, {
    search: 'complex search query',
    // ... other params
  });
} catch (error) {
  if (error.message.includes('timed out')) {
    // Handle timeout
    console.error('Query timed out, using cached results');
  }
}
```

## Best Practices

1. **Use AdvancedQueryBuilder** for complex queries with multiple JOINs
2. **Use batch operations** for bulk inserts/updates (more efficient than loops)
3. **Use service composition** for multi-step operations that should be atomic
4. **Use retry** for operations that might fail due to transient errors
5. **Use caching** for frequently accessed, rarely-changing data
6. **Use timeouts** for operations that might hang
7. **Use parallel services** for independent operations that can run concurrently

