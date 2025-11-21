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

