# Marketplace Utilities

Centralized utilities for marketplace services to reduce boilerplate and improve consistency.

## Database Utilities (`database.ts`)

### `getDatabasePool()`
Get database pool with error handling.

### `withTransaction<T>(operation)`
Execute a function within a database transaction. Handles BEGIN, COMMIT, ROLLBACK automatically.

```typescript
const result = await withTransaction(async (client) => {
  // Your database operations here
  return data;
});
```

### `withClient<T>(operation)`
Execute a function with a database client (no transaction). Useful for read-only operations.

### `parseMetadata(metadata)`, `stringifyMetadata(metadata)`
Parse/stringify JSON metadata from/to database.

### `parseJsonData<T>(data)`
Parse JSON data from database (handles string, object, or array).

### `parseTraits(traitsJson)`
Parse traits array from database.

## Service Helpers (`serviceHelpers.ts`)

### `withServiceErrorHandling<T>(operation, context)`
Execute a service operation with standardized error handling.

### `parseCount(result)`
Parse count result from database.

### `safeParseInt(value, defaultValue)`, `safeParseFloat(value, defaultValue)`
Safe parse integer/float with default values.

### `buildOrderBy(orderBy, direction)`
Build ORDER BY clause.

### `buildLimitOffset(limit, offset)`
Build LIMIT and OFFSET clause.

### `normalizePagination(limit, offset, defaultLimit, maxLimit)`
Normalize pagination parameters.

### `isValidUuid(value)`
Check if a value is a valid UUID.

### `requireValue<T>(value, errorMessage)`
Ensure a value is not null/undefined.

## Validators (`validators.ts`)

### `validatePrice(priceCredits)`
Validate listing price against min/max limits.

### `validateStockLimit(stockLimit)`
Validate stock limit value.

### `validateListingCreation(input)`
Validate required fields for listing creation.

### `validateSellerId(sellerId)`
Validate seller ID is present.

### `validateCreditAmount(amount)`
Validate credit amount (integer, non-zero).

### `validateTransactionAmount(amount)`
Validate transaction amount (integer, non-zero).

### `validatePagination(limit, offset, maxLimit)`
Validate pagination parameters.

## Query Builder (`queryBuilder.ts`)

### `QueryBuilder`
Build dynamic WHERE clauses with parameterized values.

```typescript
const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true) // optional
  .like('title', searchTerm, true); // optional

const whereClause = builder.buildWhere();
const params = builder.getParams();
```

Methods:
- `equals(column, value, optional)` - Add equality condition
- `gte(column, value, optional)` - Add >= condition
- `lte(column, value, optional)` - Add <= condition
- `like(column, value, optional)` - Add LIKE condition
- `in(column, values, optional)` - Add IN condition
- `addRaw(condition, ...values)` - Add custom condition

## Result Mappers (`resultMappers.ts`)

### `mapListingWithDesigns(row)`
Map database row to MarketplaceListingWithDesigns.

### `mapDesignPreview(row)`
Map database row to ListingDesignPreview.

### `mapDropTraits(traitsJson)`
Map drop traits from database.

### `mapListingStatus(status)`
Map listing status.

## Usage Examples

### Using Transaction Helper

```typescript
import { withTransaction } from '../utils/database';

static async createListing(...) {
  return await withTransaction(async (client) => {
    // All database operations here
    // Transaction automatically committed or rolled back
    return result;
  });
}
```

### Using Validators

```typescript
import { validatePrice, validateListingCreation } from '../utils/validators';

static async createListing(sellerId: string, input: {...}) {
  validateSellerId(sellerId);
  validateListingCreation(input);
  // Continue with creation...
}
```

### Using Query Builder

```typescript
import { QueryBuilder } from '../utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true)
  .like('title', searchTerm, true);

const whereClause = builder.buildWhere();
const params = builder.getParams();
```

### Using Service Helpers

```typescript
import { parseCount, safeParseInt } from '../utils/serviceHelpers';

const count = parseCount(result.rows);
const total = safeParseInt(row.total, 0);
```

## Advanced Query Builder (`advancedQueryBuilder.ts`)

### `AdvancedQueryBuilder`

Extended query builder with support for JOINs, CTEs, aggregations, and more.

```typescript
import { AdvancedQueryBuilder } from '../utils/advancedQueryBuilder';

const builder = AdvancedQueryBuilder.create()
  .select(['ml.*', 'ud.name', 'ud.image_data_url'])
  .from('marketplace_listings', 'ml')
  .leftJoin('user_designs', 'ml.design_set_id = ud.design_set_id', 'ud')
  .equals('ml.status', 'active')
  .orderByColumn('ml.created_at', 'DESC')
  .limit(20)
  .offset(0);

const { sql, params } = builder.build();
```

Features:
- **JOINs**: `innerJoin()`, `leftJoin()`, `join()` with custom types
- **CTEs**: `withCte()` for Common Table Expressions
- **GROUP BY**: `groupByColumns()` with optional HAVING
- **ORDER BY**: `orderByColumn()` with NULLS FIRST/LAST
- **Pagination**: `limit()`, `offset()`

## Batch Operations (`batchOperations.ts`)

### `executeBatch<T>(operations, options)`

Execute multiple operations in a single transaction with error handling.

```typescript
import { executeBatch } from '../utils/batchOperations';

const result = await executeBatch(
  items.map(item => ({
    item,
    operation: async (client, item) => {
      // Your operation here
      return await client.query('INSERT INTO ...', [item.id]);
    },
  })),
  {
    stopOnError: false, // Continue on error
    continueOnError: true, // Track failures
    batchSize: 100, // Process in chunks
  }
);

console.log(`Successful: ${result.successful.length}`);
console.log(`Failed: ${result.failed.length}`);
```

### `batchInsert<T>(client, table, items, options)`

Efficient batch insert operation.

```typescript
import { batchInsert } from '../utils/batchOperations';

const inserted = await batchInsert(
  client,
  'marketplace_listings',
  listings,
  {
    columns: ['design_set_id', 'seller_id', 'title', 'price_credits'],
    onConflict: 'ON CONFLICT (id) DO NOTHING',
    returning: 'RETURNING *',
  }
);
```

### `batchUpdate<T>(client, table, items, options)`

Batch update operations.

```typescript
import { batchUpdate } from '../utils/batchOperations';

const updated = await batchUpdate(
  client,
  'marketplace_listings',
  listings,
  {
    whereColumn: 'id',
    updateColumns: ['status', 'stock_available'],
    returning: 'RETURNING *',
  }
);
```

### `processInParallelBatches<T, R>(items, processor, options)`

Process items in parallel with concurrency control.

```typescript
import { processInParallelBatches } from '../utils/batchOperations';

const results = await processInParallelBatches(
  listingIds,
  async (id) => await fetchListingDetails(id),
  {
    batchSize: 50,
    concurrency: 10, // Max 10 parallel operations
  }
);
```

## Service Composition (`serviceComposition.ts`)

### `composeServices<T1, T2, ...>(step1, step2, ...)`

Compose multiple service operations in sequence.

```typescript
import { composeServices } from '../utils/serviceComposition';

const result = await composeServices(
  async (client) => {
    // Step 1: Create listing
    return await ListingService.createListing(client, ...);
  },
  async (client, listing) => {
    // Step 2: Associate tags
    return await TagService.associateTags(client, listing.id, tags);
  },
  async (client, listing) => {
    // Step 3: Cache listing
    return await ListingCacheManager.cacheListing(client, listing);
  }
);

console.log(`Total duration: ${result.totalDuration}ms`);
console.log(`Steps: ${result.steps.map(s => s.name).join(' -> ')}`);
```

### `parallelServices<T>(operations)`

Execute independent operations in parallel.

```typescript
import { parallelServices } from '../utils/serviceComposition';

const results = await parallelServices({
  wallet: async (client) => await WalletService.getWallet(client, userId),
  listings: async (client) => await ListingService.getMyListings(client, userId),
  purchases: async (client) => await PurchaseService.getPurchases(client, userId),
});

// results.wallet, results.listings, results.purchases
```

### `retryService<TInput, TOutput>(operation, options)`

Retry service operations with exponential backoff.

```typescript
import { retryService } from '../utils/serviceComposition';

const operation = retryService(
  async (client, listingId) => {
    return await PurchaseService.executePurchase(client, listingId, buyerId);
  },
  {
    maxRetries: 3,
    initialDelay: 100,
    backoffMultiplier: 2,
    retryableErrors: ['deadlock', 'timeout'],
  }
);
```

### `timeoutService<TInput, TOutput>(operation, timeoutMs)`

Add timeout to service operations.

```typescript
import { timeoutService } from '../utils/serviceComposition';

const operation = timeoutService(
  async (client, query) => {
    return await ListingQueryService.getListings(client, query);
  },
  5000 // 5 second timeout
);
```

### `cachedService<TInput, TOutput>(operation, options)`

Cache service operation results.

```typescript
import { cachedService } from '../utils/serviceComposition';

const operation = cachedService(
  async (client, listingId) => {
    return await ListingQueryService.getListingById(client, listingId);
  },
  {
    cacheKey: (listingId) => `listing:${listingId}`,
    ttl: 300000, // 5 minutes
  }
);
```

