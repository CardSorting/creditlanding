# Search Query Tracking Setup Guide

## Overview

Production-ready search query tracking has been implemented to improve search suggestions and analytics. The system tracks actual user search queries and uses them to provide better, more relevant suggestions.

## Features

✅ **Automatic Tracking**: All search queries are automatically tracked  
✅ **In-Memory Buffering**: Queries are buffered in memory for performance  
✅ **Batch Database Writes**: Queries are flushed to database in batches  
✅ **Smart Suggestions**: Suggestions prioritize actual user queries  
✅ **Fallback Support**: Falls back to tags/titles if no tracked queries exist  
✅ **Non-Blocking**: Tracking doesn't slow down search requests  

## Database Setup

### 1. Run Migration

```bash
# Apply the migration SQL
psql $DATABASE_URL -f server/src/domains/marketplace/migrations/create_search_queries_table.sql
```

Or manually run the SQL from:
`server/src/domains/marketplace/migrations/create_search_queries_table.sql`

### 2. Verify Table Creation

```sql
-- Check if table exists
SELECT * FROM search_queries LIMIT 1;

-- Check indexes
SELECT indexname FROM pg_indexes WHERE tablename = 'search_queries';
```

## Integration

### 1. Initialize Tracking Service

Add to your server startup (`server/src/index.ts`):

```typescript
import { SearchQueryTrackingService } from './domains/marketplace/services/searchQueryTrackingService';

// Initialize search query tracking
SearchQueryTrackingService.initialize();
```

### 2. Automatic Tracking

Search queries are **automatically tracked** when users search via `ListingQueryService.getListings()`. No additional code needed!

### 3. Using Search Suggestions

```typescript
import { AggregateCacheService } from './domains/marketplace/cache';

// Get search suggestions (uses tracked queries)
const suggestions = await AggregateCacheService.getSearchSuggestions('mod', 10);
// Returns: [{ query: 'modern', count: 45, category: 'recent_searches' }, ...]
```

## How It Works

### Tracking Flow

```
User Search Request
    ↓
ListingQueryService.getListings()
    ↓
SearchQueryTrackingService.trackSearchQuery()
    ↓
In-Memory Buffer (immediate)
    ↓
Periodic Flush (every 30s or 100 queries)
    ↓
Database (search_queries table)
```

### Suggestion Flow

```
User Types "mod"
    ↓
SearchQueryTrackingService.getSearchSuggestions("mod")
    ↓
Query Database (last 30 days)
    ↓
Return: ["modern", "modern design", "modern card", ...]
    ↓
If < 10 results, supplement with tags/titles
```

## Configuration

### Buffer Settings

Located in `searchQueryTrackingService.ts`:

```typescript
private static readonly BATCH_SIZE = 100;        // Flush when buffer reaches 100
private static readonly FLUSH_INTERVAL = 30000;  // Flush every 30 seconds
```

### Cache Settings

```typescript
private static readonly CACHE_TTL = 3600; // 1 hour cache for popular queries
```

## Monitoring

### Check Tracked Queries

```sql
-- Total queries tracked
SELECT COUNT(*) FROM search_queries;

-- Popular queries (last 7 days)
SELECT query, COUNT(*) as count
FROM search_queries
WHERE searched_at >= NOW() - INTERVAL '7 days'
GROUP BY query
ORDER BY count DESC
LIMIT 20;

-- Queries per day
SELECT DATE(searched_at) as date, COUNT(*) as count
FROM search_queries
GROUP BY DATE(searched_at)
ORDER BY date DESC;
```

### Check Buffer Status

```typescript
import { SearchQueryTrackingService } from './domains/marketplace/services/searchQueryTrackingService';

// Force flush buffered queries
await SearchQueryTrackingService.forceFlush();
```

## Maintenance

### Refresh Materialized View

The materialized view `mv_popular_search_queries` should be refreshed periodically:

```sql
-- Refresh manually
SELECT refresh_popular_search_queries();

-- Or schedule via cron/pg_cron
SELECT cron.schedule('refresh-popular-queries', '0 * * * *', 'SELECT refresh_popular_search_queries()');
```

### Cleanup Old Queries

Queries older than 90 days can be cleaned up:

```sql
-- Manual cleanup
SELECT cleanup_old_search_queries();

-- Or schedule via cron
SELECT cron.schedule('cleanup-old-queries', '0 2 * * 0', 'SELECT cleanup_old_search_queries()');
```

## Performance

### Expected Performance

- **Tracking Overhead**: < 1ms (non-blocking, buffered)
- **Suggestion Query**: 10-50ms (with indexes)
- **Cache Hit**: < 1ms

### Optimization Tips

1. **Indexes**: All necessary indexes are created automatically
2. **Materialized View**: Use `mv_popular_search_queries` for frequent queries
3. **Caching**: Suggestions are cached for 5 minutes
4. **Batch Writes**: Queries are written in batches for efficiency

## Troubleshooting

### Queries Not Being Tracked

1. Check if tracking service is initialized:
   ```typescript
   SearchQueryTrackingService.initialize();
   ```

2. Verify search queries have `search` parameter:
   ```typescript
   // This will be tracked
   await ListingQueryService.getListings({ search: 'modern' });
   
   // This won't be tracked (no search parameter)
   await ListingQueryService.getListings({ sellerId: '123' });
   ```

### Suggestions Not Working

1. Check if table exists:
   ```sql
   SELECT * FROM search_queries LIMIT 1;
   ```

2. Verify queries are being tracked:
   ```sql
   SELECT COUNT(*) FROM search_queries;
   ```

3. Check cache:
   ```typescript
   // Force refresh
   const suggestions = await AggregateCacheService.getSearchSuggestions('test', 10);
   ```

### High Memory Usage

If buffer grows too large:

1. Reduce `BATCH_SIZE` (flush more frequently)
2. Reduce `FLUSH_INTERVAL` (flush more often)
3. Manually flush: `await SearchQueryTrackingService.forceFlush()`

## API Reference

### SearchQueryTrackingService

```typescript
// Track a search query
await SearchQueryTrackingService.trackSearchQuery(
  query: string,
  resultCount: number,
  userId?: string,
  filters?: { tags?: string[]; minPrice?: number; maxPrice?: number; }
);

// Get popular queries
const popular = await SearchQueryTrackingService.getPopularQueries(
  limit: number = 20,
  timeWindowHours: number = 24 * 7
);

// Get search suggestions
const suggestions = await SearchQueryTrackingService.getSearchSuggestions(
  prefix: string,
  limit: number = 10
);

// Initialize tracking (call on startup)
SearchQueryTrackingService.initialize();

// Force flush buffered queries
await SearchQueryTrackingService.forceFlush();
```

### AggregateCacheService

```typescript
// Get search suggestions (uses tracked queries + fallback)
const suggestions = await AggregateCacheService.getSearchSuggestions(
  prefix: string,
  limit: number = 10
);
```

## Migration Notes

### From Old Implementation

The old implementation used tags and titles only. The new implementation:

1. ✅ **Backward Compatible**: Still uses tags/titles as fallback
2. ✅ **Better Relevance**: Prioritizes actual user queries
3. ✅ **Automatic**: No code changes needed (already integrated)
4. ✅ **Non-Breaking**: Falls back gracefully if tracking fails

### Database Migration

If you already have a `search_queries` table:

```sql
-- Check if table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_name = 'search_queries'
);

-- If exists, verify schema matches
\d search_queries
```

If schema differs, run the migration SQL which uses `CREATE TABLE IF NOT EXISTS`.

## Next Steps

1. ✅ Run database migration
2. ✅ Initialize tracking service on startup
3. ✅ Monitor tracked queries
4. ✅ Set up periodic materialized view refresh
5. ✅ Set up periodic cleanup of old queries
6. ✅ Monitor suggestion quality

## Support

For issues or questions:
1. Check server logs for tracking errors
2. Verify database table exists
3. Check buffer status
4. Review this guide

