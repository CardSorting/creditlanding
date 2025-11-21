# Drop System Utilities

This directory contains reusable utilities that simplify common patterns across drop services.

## QueryBuilder (`queryBuilder.ts`)

Simplifies building dynamic WHERE clauses with parameterized queries.

### Features
- Type-safe condition building
- Automatic parameter indexing
- Support for common operators (=, !=, >, >=, <, <=, LIKE, IN, IS NULL, IS NOT NULL)
- Optional conditions (only added if value is truthy)
- Raw SQL support for complex conditions

### Usage

```typescript
import { QueryBuilder } from '../utils/queryBuilder';

// Simple example
const builder = QueryBuilder.create()
  .equals('status', 'active')
  .equals('user_id', userId)
  .gte('price', minPrice, true) // Optional - only added if minPrice is truthy
  .lte('price', maxPrice, true);

const whereClause = builder.buildWhere(); // "WHERE status = $1 AND user_id = $2 AND price >= $3"
const params = builder.getParams(); // ['active', userId, minPrice]
```

### Methods

- `equals(column, value, optional?)` - Add equality condition
- `gte(column, value, optional?)` - Add >= condition
- `lte(column, value, optional?)` - Add <= condition
- `like(column, value, optional?)` - Add LIKE condition (with % wildcards)
- `in(column, values[], optional?)` - Add IN condition
- `addRaw(condition, ...values)` - Add custom SQL condition
- `buildWhere()` - Build WHERE clause string
- `getParams()` - Get parameter array
- `reset()` - Reset builder

## Paginated Query (`paginatedQuery.ts`)

Simplifies paginated queries with automatic count calculation.

### Features
- Automatic count query generation
- Parallel count and data queries
- Built-in pagination validation
- Result transformation support

### Usage

```typescript
import { executePaginatedQuery } from '../utils/paginatedQuery';
import { QueryBuilder } from '../utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active');

const result = await executePaginatedQuery({
  pool: getDatabasePool(),
  baseQuery: 'SELECT * FROM listings',
  queryBuilder: builder,
  orderBy: 'created_at',
  pagination: { limit: 20, offset: 0 },
  transform: (row) => ({ ...row, processed: true }),
});
```

## Service Helpers (`serviceHelpers.ts`)

Common utilities for service methods.

### Features
- Standardized error handling wrapper
- Safe parsing utilities
- Common query helpers

### Usage

```typescript
import { withServiceErrorHandling, parseCount, safeParseInt } from '../utils/serviceHelpers';

// Error handling wrapper
const result = await withServiceErrorHandling(
  async () => {
    // Your service logic
    return data;
  },
  { operation: 'get user collection', userId }
);

// Parse count result
const total = parseCount(countResult.rows);

// Safe integer parsing
const value = safeParseInt(row.count, 0);
```

### Functions

- `withServiceErrorHandling(operation, context)` - Wrap operations with standardized error handling
- `parseCount(result)` - Parse count from query result
- `safeParseInt(value, default)` - Safely parse integer with default
- `safeParseFloat(value, default)` - Safely parse float with default
- `buildOrderBy(column, direction)` - Build ORDER BY clause

## Benefits

1. **Consistency**: All services use the same patterns
2. **Reduced Complexity**: Complex query building is simplified
3. **Type Safety**: TypeScript types ensure correctness
4. **Maintainability**: Changes to patterns only need to be made once
5. **Readability**: Code is more declarative and easier to understand

## Migration Guide

### Before (Complex)
```typescript
const conditions: string[] = ['status = $1'];
const params: any[] = ['active'];
let paramIndex = 2;

if (options?.userId) {
  conditions.push(`user_id = $${paramIndex}`);
  params.push(options.userId);
  paramIndex++;
}

const whereClause = conditions.join(' AND ');
const countResult = await pool.query(`SELECT COUNT(*) FROM table WHERE ${whereClause}`, params);
const total = parseInt(countResult.rows[0]?.count || '0', 10);
```

### After (Simple)
```typescript
const builder = QueryBuilder.create()
  .equals('status', 'active')
  .equals('user_id', options?.userId, true);

const whereClause = builder.buildWhere();
const params = builder.getParams();
const countResult = await pool.query(`SELECT COUNT(*) FROM table ${whereClause}`, params);
const total = parseCount(countResult.rows);
```

