# Utilities Documentation

Complete documentation for marketplace utility functions and helpers.

## Overview

Utilities are organized in the `utils/` directory and provide reusable functions for common patterns.

## Database Utilities (`utils/database.ts`)

### `withTransaction<T>(operation)`

Execute a function within a database transaction. Handles BEGIN, COMMIT, ROLLBACK automatically.

```typescript
import { withTransaction } from '../utils/database';

const result = await withTransaction(async (client) => {
  // All operations here are atomic
  // Transaction automatically committed or rolled back
  return data;
});
```

### `withClient<T>(operation)`

Execute a function with a database client (no transaction). Useful for read-only operations.

```typescript
import { withClient } from '../utils/database';

const result = await withClient(async (client) => {
  // Read-only operations
  return data;
});
```

### `parseMetadata(metadata)`, `stringifyMetadata(metadata)`

Parse/stringify JSON metadata from/to database.

```typescript
import { parseMetadata, stringifyMetadata } from '../utils/database';

const metadata = parseMetadata(row.metadata);
const jsonString = stringifyMetadata({ key: 'value' });
```

### `parseJsonData<T>(data)`

Parse JSON data from database (handles string, object, or array).

```typescript
import { parseJsonData } from '../utils/database';

const traits = parseJsonData<Array<{ trait_type: string; value: string }>>(row.traits);
```

### `parseTraits(traitsJson)`

Parse traits array from database.

```typescript
import { parseTraits } from '../utils/database';

const traits = parseTraits(row.drop_traits);
```

## Validators (`utils/validators.ts`)

### `validatePrice(priceCredits)`

Validate listing price against min/max limits.

```typescript
import { validatePrice } from '../utils/validators';

validatePrice(priceCredits); // Throws BadRequestError if invalid
```

### `validateStockLimit(stockLimit)`

Validate stock limit value.

```typescript
import { validateStockLimit } from '../utils/validators';

validateStockLimit(stockLimit);
```

### `validateListingCreation(input)`

Validate required fields for listing creation.

```typescript
import { validateListingCreation } from '../utils/validators';

validateListingCreation({
  designSetId: 'uuid',
  title: 'My Listing',
  priceCredits: 100,
});
```

### `validateSellerId(sellerId)`

Validate seller ID is present.

```typescript
import { validateSellerId } from '../utils/validators';

validateSellerId(sellerId);
```

### `validatePagination(options)`

Validate pagination parameters.

```typescript
import { validatePagination } from '../utils/validators';

const { limit, offset } = validatePagination({
  limit: 20,
  offset: 0,
});
```

## Service Helpers (`utils/serviceHelpers.ts`)

### `withServiceErrorHandling<T>(operation, context)`

Execute a service operation with standardized error handling.

```typescript
import { withServiceErrorHandling } from '../utils/serviceHelpers';

const result = await withServiceErrorHandling(
  async () => await ListingService.createListing(...),
  { operation: 'create listing', sellerId }
);
```

### `parseCount(result)`

Parse count result from database.

```typescript
import { parseCount } from '../utils/serviceHelpers';

const count = parseCount(result.rows);
```

### `safeParseInt(value, defaultValue)`, `safeParseFloat(value, defaultValue)`

Safe parse integer/float with default values.

```typescript
import { safeParseInt, safeParseFloat } from '../utils/serviceHelpers';

const total = safeParseInt(row.total, 0);
const price = safeParseFloat(row.price, 0.0);
```

### `buildOrderBy(orderBy, direction)`

Build ORDER BY clause.

```typescript
import { buildOrderBy } from '../utils/serviceHelpers';

const orderBy = buildOrderBy('created_at', 'DESC');
```

### `normalizePagination(limit, offset, defaultLimit, maxLimit)`

Normalize pagination parameters.

```typescript
import { normalizePagination } from '../utils/serviceHelpers';

const { limit, offset } = normalizePagination(
  req.query.limit,
  req.query.offset,
  20, // defaultLimit
  500  // maxLimit
);
```

## Query Builder (`utils/queryBuilder.ts`)

### `QueryBuilder`

Build dynamic WHERE clauses with parameterized values.

```typescript
import { QueryBuilder } from '../utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true) // optional
  .like('title', searchTerm, true); // optional

const whereClause = builder.buildWhere();
const params = builder.getParams();
```

**Methods**:
- `equals(column, value, optional)` - Add equality condition
- `gte(column, value, optional)` - Add >= condition
- `lte(column, value, optional)` - Add <= condition
- `like(column, value, optional)` - Add LIKE condition
- `in(column, values, optional)` - Add IN condition
- `addRaw(condition, ...values)` - Add custom condition

## Advanced Query Builder (`utils/advancedQueryBuilder.ts`)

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

**Features**:
- JOINs: `innerJoin()`, `leftJoin()`, `join()` with custom types
- CTEs: `withCte()` for Common Table Expressions
- GROUP BY: `groupByColumns()` with optional HAVING
- ORDER BY: `orderByColumn()` with NULLS FIRST/LAST
- Pagination: `limit()`, `offset()`

## Batch Operations (`utils/batchOperations.ts`)

### `executeBatch<T>(operations, options)`

Execute multiple operations in a single transaction with error handling.

```typescript
import { executeBatch } from '../utils/batchOperations';

const result = await executeBatch(
  items.map(item => ({
    item,
    operation: async (client, item) => {
      // Your operation here
    },
  })),
  {
    stopOnError: false,
    continueOnError: true,
    batchSize: 100,
  }
);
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
    columns: ['design_set_id', 'seller_id', 'title'],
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
    concurrency: 10,
  }
);
```

## Service Composition (`utils/serviceComposition.ts`)

### `composeServices<T1, T2, ...>(step1, step2, ...)`

Compose multiple service operations in sequence.

```typescript
import { composeServices } from '../utils/serviceComposition';

const result = await composeServices(
  async (client) => await ListingService.createListing(...),
  async (client, listing) => await TagService.associateTags(...),
  async (client, listing) => await ListingCacheManager.cacheListing(...)
);
```

### `parallelServices<T>(operations)`

Execute independent operations in parallel.

```typescript
import { parallelServices } from '../utils/serviceComposition';

const results = await parallelServices({
  wallet: async (client) => await WalletService.getWallet(...),
  listings: async (client) => await ListingService.getMyListings(...),
});
```

### `retryService<TInput, TOutput>(operation, options)`

Retry service operations with exponential backoff.

```typescript
import { retryService } from '../utils/serviceComposition';

const operation = retryService(
  async (client, listingId) => {
    return await PurchaseService.executePurchase(...);
  },
  {
    maxRetries: 3,
    initialDelay: 100,
    backoffMultiplier: 2,
    retryableErrors: ['deadlock', 'timeout'],
  }
);
```

### `cachedService<TInput, TOutput>(operation, options)`

Cache service operation results.

```typescript
import { cachedService } from '../utils/serviceComposition';

const operation = cachedService(
  async (client, listingId) => {
    return await ListingQueryService.getListingById(...);
  },
  {
    cacheKey: (listingId) => `listing:${listingId}`,
    ttl: 300000, // 5 minutes
  }
);
```

### `timeoutService<TInput, TOutput>(operation, timeoutMs)`

Add timeout to service operations.

```typescript
import { timeoutService } from '../utils/serviceComposition';

const operation = timeoutService(
  async (client, query) => {
    return await ListingQueryService.getListings(...);
  },
  5000 // 5 second timeout
);
```

## Result Mappers (`utils/resultMappers.ts`)

### `mapListingWithDesigns(row)`

Map database row to MarketplaceListingWithDesigns.

```typescript
import { mapListingWithDesigns } from '../utils/resultMappers';

const listing = mapListingWithDesigns(row);
```

### `mapDesignPreview(row)`

Map database row to ListingDesignPreview.

```typescript
import { mapDesignPreview } from '../utils/resultMappers';

const design = mapDesignPreview(row);
```

## Drop Helpers (`utils/dropHelpers.ts`)

### `configureDropFields(options)`

Configure drop-specific fields for listings.

```typescript
import { configureDropFields } from '../utils/dropHelpers';

const dropConfig = configureDropFields({
  isDrop: true,
  dropStartTime: new Date('2024-12-25T00:00:00Z'),
  dropEndTime: new Date('2024-12-31T23:59:59Z'),
  stockLimit: 100,
  collectionName: 'Winter Collection',
  rarity: 'rare',
  traits: [...],
});
```

---

**See Also**: [Examples - Advanced](../examples/advanced.md) | [Utils README](../utils/README.md)

