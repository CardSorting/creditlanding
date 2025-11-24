# Drop System - Quick Reference Guide

## Quick Links

- [Full Documentation](./DOCUMENTATION.md) - Comprehensive system documentation
- [Status Overview](./STATUS.md) - Current system status
- [Architecture](./README.md) - Architecture details

---

## API Endpoints Quick Reference

### Drop Discovery
```
GET  /api/v1/drops/upcoming
GET  /api/v1/drops/live
GET  /api/v1/drops/seller/:sellerId
```

### Collection
```
GET  /api/v1/drops/collection
GET  /api/v1/drops/collection/stats
GET  /api/v1/drops/collection/:tokenId
GET  /api/v1/drops/:listingId/tokens
```

### Transfer History
```
GET  /api/v1/drops/collection/:tokenId/transfers
GET  /api/v1/drops/collection/transfers
```

### Activity Feed
```
GET  /api/v1/drops/collection/:tokenId/activity
GET  /api/v1/drops/activity
```

### Analytics
```
GET  /api/v1/drops/:listingId/analytics
GET  /api/v1/drops/collection/:tokenId/rarity
GET  /api/v1/drops/:listingId/rarity-rankings
```

### User Lookup
```
GET  /api/v1/drops/users/search?q=username
GET  /api/v1/drops/users/:userId
```

---

## Service Quick Reference

### DropService
```typescript
DropService.validateDropConfig(config)
DropService.calculateDropStatus(startTime, endTime, stockAvailable, stockLimit)
DropService.getDropInfo(listing)
DropService.updateAllDropStatuses()
```

### DropQueryService
```typescript
DropQueryService.getDrops(options)
DropQueryService.getUpcomingDrops(limit, offset)
DropQueryService.getLiveDrops(limit, offset)
DropQueryService.getSellerDrops(sellerId)
```

### DropOwnershipService
```typescript
DropOwnershipService.createOwnershipToken(client, purchaseId, listingId, designSetId, ownerId, price)
DropOwnershipService.getUserCollection(userId, options)
DropOwnershipService.getOwnershipToken(tokenId)
DropOwnershipService.getDropTokens(listingId, options)
DropOwnershipService.checkOwnership(userId, listingId)
DropOwnershipService.getCollectionStats(userId)
```

### DropTransferService
```typescript
DropTransferService.getTransferHistory(tokenId)
DropTransferService.getUserTransferHistory(userId, options)
```

### DropActivityService
```typescript
DropActivityService.logActivity(client, input)
DropActivityService.getTokenActivity(tokenId, options)
DropActivityService.getUserActivity(userId, options)
DropActivityService.getRecentActivity(options)
```

### DropAnalyticsService
```typescript
DropAnalyticsService.getCollectionAnalytics(listingId)
DropAnalyticsService.calculateRarityScore(tokenId)
DropAnalyticsService.getRarityRankings(listingId, options)
```

---

## Constants Quick Reference

### Status Values
```typescript
DROP_STATUS.UPCOMING
DROP_STATUS.LIVE
DROP_STATUS.ENDED

TRANSFER_TYPE.PURCHASE
TRANSFER_TYPE.TRANSFER
TRANSFER_TYPE.GIFT
TRANSFER_TYPE.SALE

ACTIVITY_TYPE.MINT
ACTIVITY_TYPE.TRANSFER
ACTIVITY_TYPE.SALE
```

### Limits
```typescript
PAGINATION.DEFAULT_LIMIT      // 20
PAGINATION.ACTIVITY_LIMIT      // 50
PAGINATION.TRANSFER_LIMIT      // 50
PAGINATION.MAX_LIMIT           // 100

DROP_STOCK.MIN_LIMIT           // 1
DROP_STOCK.MAX_LIMIT           // 10000

DROP_SCHEDULING.MIN_ADVANCE_MS // 1 hour
DROP_SCHEDULING.MAX_ADVANCE_MS // 90 days
```

---

## Utility Quick Reference

### Database
```typescript
getDatabasePool()
withTransaction(async (client) => { ... })
parseJsonData<T>(jsonData, defaultValue)
parseTraits(traitsJson)
parseMetadata(metadata)
stringifyMetadata(metadata)
```

### Query Builder
```typescript
QueryBuilder.create()
  .equals('column', value, optional)
  .gte('column', value, optional)
  .lte('column', value, optional)
  .like('column', value, optional)
  .buildWhere()
  .getParams()
```

### Service Helpers
```typescript
withServiceErrorHandling(async () => { ... }, context)
parseCount(result)
safeParseInt(value, defaultValue)
safeParseFloat(value, defaultValue)
```

### Business Rules
```typescript
verifyTokenOwnership(tokenId, userId)
```

---

## Common Patterns

### Service Method Pattern
```typescript
static async methodName(...args): Promise<Result> {
  return withServiceErrorHandling(async () => {
    const pool = getDatabasePool();
    // ... implementation
    return result;
  }, { operation: 'method name', ...context });
}
```

### Transaction Pattern
```typescript
return withTransaction(async (client) => {
  // ... operations
  return result;
});
```

### Query Pattern
```typescript
const builder = QueryBuilder.create()
  .equals('column', value, true);
const whereClause = builder.buildWhere();
const params = builder.getParams();
```

### Result Mapping Pattern
```typescript
const result = await pool.query(...);
return result.rows.map(mapOwnershipTokenWithDetails);
```

---

## Error Messages

```typescript
ERROR_MESSAGES.OWNERSHIP_TOKEN_NOT_FOUND
ERROR_MESSAGES.NOT_TOKEN_OWNER
ERROR_MESSAGES.INVALID_PRICE
ERROR_MESSAGES.USER_NOT_FOUND
ERROR_MESSAGES.DATABASE_POOL_UNAVAILABLE
```

---

## Type Imports

```typescript
import {
  DropStatus,
  DropConfig,
  DropInfo,
  DropOwnershipToken,
  DropOwnershipWithListing,
  TransferRecord,
  TransferType,
  ActivityRecord,
  ActivityType,
  RarityScore,
  CollectionAnalytics,
} from '../types';
```

---

## File Locations

- **Types**: `types/index.ts`
- **Constants**: `constants.ts`
- **Validators**: `validators/dropValidators.ts`
- **Database Utils**: `utils/database.ts`
- **Query Builder**: `utils/queryBuilder.ts`
- **Services**: `services/*.ts`
- **Controllers**: `controllers/dropController.ts`
- **Routes**: `routes/index.ts`

---

## Common Tasks

### Add New Endpoint
1. Add controller method in `controllers/dropController.ts`
2. Add route in `routes/index.ts` with Swagger docs
3. Use centralized error handling

### Add New Service Method
1. Create method using `withServiceErrorHandling` wrapper
2. Use `getDatabasePool()` or `withTransaction()`
3. Use `QueryBuilder` for WHERE clauses
4. Use centralized constants and types

### Add New Constant
1. Add to `constants.ts`
2. Export type if needed
3. Use in services

### Add New Type
1. Add to `types/index.ts`
2. Export if needed
3. Use in services

---

## Testing Checklist

- [ ] Service method uses error handling wrapper
- [ ] Uses centralized constants
- [ ] Uses centralized types
- [ ] Uses QueryBuilder for WHERE clauses
- [ ] Uses centralized utilities
- [ ] Proper error messages
- [ ] Pagination support
- [ ] Type safety

---

## Troubleshooting

### Common Issues

**Error: "Database pool not available"**
- Check database connection
- Verify `getDatabasePool()` is used correctly

**Error: "Ownership token not found"**
- Verify token ID is correct
- Check if token exists in database

**Error: "You do not own this token"**
- Verify user ID matches token owner
- Check authentication

**Performance Issues**
- Check pagination limits
- Verify database indexes
- Review query patterns

---

## Support

For detailed information, see:
- [Full Documentation](./DOCUMENTATION.md)
- [Status Overview](./STATUS.md)
- [Architecture Guide](./README.md)

