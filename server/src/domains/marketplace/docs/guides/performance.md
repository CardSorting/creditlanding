# Performance Guide

Optimization tips and performance considerations for the marketplace domain.

## Caching

### Query Result Caching

Query results are cached for 5 minutes by default (configurable).

**Enable/Disable Cache**:
```typescript
// Disable cache for real-time data
const result = await ListingQueryService.getListings({
  status: 'active',
  enableCache: false,
});

// Custom cache TTL
const result = await ListingQueryService.getListings({
  status: 'active',
  enableCache: true,
  cacheTTL: 600, // 10 minutes
});
```

### Cache Invalidation

Caches are automatically invalidated on:
- Listing creation
- Listing updates
- Purchase completion
- Stock changes

**Manual Invalidation**:
```typescript
import { ListingCacheManager } from '../cache/listingCacheManager';

await ListingCacheManager.invalidateListing(listingId);
await ListingCacheManager.invalidateQuery(params);
```

## Pagination

### Best Practices

- Use appropriate `limit` values (default: 20, max: 500)
- Use `offset` for page-based navigation
- Check `hasMore` to determine if more results exist

**Example**:
```typescript
const result = await ListingQueryService.getListings({
  limit: 20,
  offset: 0,
});

if (result.pagination.hasMore) {
  // Load more results
  const nextPage = await ListingQueryService.getListings({
    limit: 20,
    offset: 20,
  });
}
```

## Database Indexes

The following indexes are created automatically:

- `idx_marketplace_status` - Status filtering
- `idx_marketplace_seller` - Seller filtering
- `idx_credit_tx_user` - Transaction queries
- `idx_design_purchases_buyer` - Purchase queries
- `ux_design_purchases_unique` - Prevent duplicate purchases
- `ux_active_listing_once` - One active listing per design set/seller

## Query Optimization

### Use ListingQueryService

Always use `ListingQueryService` for queries (optimized with CTEs and proper indexing).

**Good**:
```typescript
const result = await ListingQueryService.getListings({
  status: 'active',
  search: 'premium',
});
```

**Bad**:
```typescript
// Don't write raw queries - use ListingQueryService
const result = await client.query('SELECT * FROM marketplace_listings ...');
```

### Batch Operations

Use batch operations for bulk inserts/updates.

**Good**:
```typescript
import { batchInsert } from '../utils/batchOperations';

await batchInsert(client, 'marketplace_listings', listings, {
  returning: 'RETURNING *',
});
```

**Bad**:
```typescript
// Don't loop and insert individually
for (const listing of listings) {
  await client.query('INSERT INTO ...', [listing]);
}
```

### Parallel Operations

Use parallel services for independent operations.

**Good**:
```typescript
import { parallelServices } from '../utils/serviceComposition';

const results = await parallelServices({
  wallet: async (client) => await WalletService.getWallet(...),
  listings: async (client) => await ListingService.getMyListings(...),
});
```

**Bad**:
```typescript
// Don't await sequentially
const wallet = await WalletService.getWallet(...);
const listings = await ListingService.getMyListings(...);
```

## Performance Monitoring

### Query Performance Metrics

Query results include performance metrics:

```typescript
const result = await ListingQueryService.getListings({...});

console.log(`Query took ${result.performance?.queryTimeMs}ms`);
console.log(`Cache hit: ${result.performance?.cacheHit}`);
```

### Timeout Protection

Use timeout service for long-running operations:

```typescript
import { timeoutService } from '../utils/serviceComposition';

const operation = timeoutService(
  async (client, query) => {
    return await ListingQueryService.getListings(query);
  },
  5000 // 5 second timeout
);
```

## Best Practices

1. **Enable caching** for frequently accessed data
2. **Use pagination** for large result sets
3. **Use batch operations** for bulk inserts/updates
4. **Use parallel services** for independent operations
5. **Monitor query performance** using metrics
6. **Set appropriate timeouts** for long-running operations
7. **Use indexes** - They're created automatically
8. **Avoid N+1 queries** - Use JOINs or batch queries

## Common Performance Issues

### Issue: Slow Query Performance

**Solution**:
- Check if cache is enabled
- Verify indexes exist
- Use `ListingQueryService` (optimized)
- Reduce result set size (pagination)

### Issue: High Database Load

**Solution**:
- Enable caching
- Use batch operations
- Reduce query frequency
- Use parallel services efficiently

### Issue: Memory Usage

**Solution**:
- Use pagination (don't fetch all results)
- Process in batches
- Clear caches periodically

---

**See Also**: [Cache Documentation](../reference/cache.md) | [Examples - Advanced](../examples/advanced.md)

