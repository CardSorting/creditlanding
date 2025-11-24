# Integration Guide: Advanced Listing Cache

This guide shows how to integrate the advanced caching system into your marketplace application.

## Quick Start

### 1. Server Initialization

Add cache initialization to your server startup:

```typescript
// server/src/index.ts or server/index.ts
import { 
  ListingCacheWarmingStrategies,
  CacheMetricsService,
  AggregateCacheService,
} from './domains/marketplace/cache';

async function initializeCache() {
  console.log('🔥 Initializing marketplace cache...');
  
  // 1. Start metrics collection (every 5 minutes)
  CacheMetricsService.startMetricsCollection(5);
  
  // 2. Initial cache warming
  await ListingCacheWarmingStrategies.warmAll()
    .catch(err => console.error('Cache warming failed:', err));
  
  // 3. Schedule periodic cache warming (every 15 minutes)
  ListingCacheWarmingStrategies.schedulePeriodicWarming(15);
  
  // 4. Schedule aggregate refresh (every 30 minutes)
  AggregateCacheService.schedulePeriodicRefresh(30);
  
  console.log('✅ Cache initialized successfully');
}

// Call during server startup
app.listen(port, async () => {
  await initializeCache();
  console.log(`Server running on port ${port}`);
});
```

### 2. Update Services

The `ListingQueryService` already uses the new cache. For other services:

```typescript
// Before
import { cache } from '../../../shared/cache';

// After
import { ListingCacheManager } from '../cache';
```

### 3. Add Health Check Endpoint

```typescript
// server/src/routes/health.ts
import { Router } from 'express';
import { CacheMetricsService } from '../domains/marketplace/cache';

const router = Router();

router.get('/cache', async (req, res) => {
  const health = CacheMetricsService.getHealthReport();
  const metrics = CacheMetricsService.getCurrentMetrics();
  
  res.status(health.status === 'critical' ? 503 : 200).json({
    status: health.status,
    metrics,
    issues: health.issues,
  });
});

router.get('/cache/stats', async (req, res) => {
  const metrics = CacheMetricsService.getCurrentMetrics();
  const aggregated = CacheMetricsService.getAggregatedMetrics(60);
  
  res.json({
    current: metrics,
    lastHour: aggregated,
  });
});

// Prometheus metrics endpoint
router.get('/metrics', async (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(CacheMetricsService.exportMetricsForPrometheus());
});

export default router;
```

### 4. Update Listing Mutations

Update any code that modifies listings to use smart invalidation:

```typescript
import { ListingCacheManager } from '../cache';

// After creating a listing
await ListingCacheManager.invalidateRelatedCaches(listing.id, {
  sellerId: listing.seller_id,
  tags: listing.tags.map(t => t.name),
  status: listing.status,
});

// After updating a listing
await ListingCacheManager.invalidateRelatedCaches(listing.id, {
  sellerId: listing.seller_id,
  tags: updatedTags,
  status: newStatus,
});

// After deleting a listing
await ListingCacheManager.invalidateSellerListings(listing.seller_id);
await ListingCacheManager.invalidateListing(listing.id);
```

## Example Usage Scenarios

### Scenario 1: High-Traffic Marketplace Homepage

```typescript
import { AggregateCacheService, ListingCacheManager } from '../cache';

async function getMarketplaceHomepage() {
  // Get cached aggregates (counts, stats)
  const aggregates = await AggregateCacheService.getMarketplaceAggregates();
  
  // Get trending listings (cached)
  const trending = await ListingCacheManager.getTrendingListings();
  
  // Get popular by multiple tags (all cached)
  const [modern, minimal, colorful] = await Promise.all([
    ListingCacheManager.getPopularByTag('modern'),
    ListingCacheManager.getPopularByTag('minimal'),
    ListingCacheManager.getPopularByTag('colorful'),
  ]);
  
  return {
    stats: aggregates,
    trending,
    collections: { modern, minimal, colorful },
  };
}
```

### Scenario 2: Search with Filters

```typescript
import { ListingQueryService } from '../services/listingQueryService';

async function searchListings(query: {
  search?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  page?: number;
}) {
  const limit = 50;
  const offset = ((query.page || 1) - 1) * limit;
  
  // Query service automatically uses cache
  const result = await ListingQueryService.getListings({
    search: query.search,
    tags: query.tags,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    sortBy: query.sortBy as any,
    limit,
    offset,
    enableCache: true, // Enabled by default
    cacheTTL: 300, // 5 minutes
  });
  
  return {
    listings: result.listings,
    pagination: result.pagination,
    cached: result.performance?.cacheHit || false,
  };
}
```

### Scenario 3: Seller Dashboard

```typescript
import { ListingCacheManager } from '../cache';
import { ListingQueryService } from '../services/listingQueryService';

async function getSellerDashboard(sellerId: string) {
  // Try cache first
  let listings = await ListingCacheManager.getSellerListings(sellerId);
  
  // If not cached, query and cache
  if (!listings) {
    const result = await ListingQueryService.getListings({
      sellerId,
      includeInactive: true,
    });
    listings = result.listings;
    
    // Cache for future requests
    await ListingCacheManager.cacheSellerListings(sellerId, listings);
  }
  
  return {
    listings,
    totalActive: listings.filter(l => l.status === 'active').length,
    totalSales: listings.reduce((sum, l) => sum + l.total_sales, 0),
  };
}
```

### Scenario 4: Real-time Monitoring Dashboard

```typescript
import { CacheMetricsService } from '../cache';

async function getCacheMonitoringData() {
  const current = CacheMetricsService.getCurrentMetrics();
  const health = CacheMetricsService.getHealthReport();
  const last60Min = CacheMetricsService.getAggregatedMetrics(60);
  const history = CacheMetricsService.getMetricsHistory(100);
  
  return {
    current: {
      hitRate: current.hitRate,
      memoryUsage: current.memoryUsageMB,
      memoryPressure: current.memoryPressure,
      avgAccessTime: current.avgAccessTimeMs,
      entries: {
        total: current.totalEntries,
        hot: current.hotEntries,
        warm: current.warmEntries,
      },
    },
    health: {
      status: health.status,
      issues: health.issues,
    },
    trends: {
      avgHitRate: last60Min.avgHitRate,
      avgMemoryUsage: last60Min.avgMemoryUsageMB,
      maxPressure: last60Min.maxMemoryPressure,
      evictions: last60Min.totalEvictions,
    },
    history: history.map(h => ({
      timestamp: h.timestamp,
      hitRate: h.hitRate,
      memoryUsageMB: h.memoryUsageMB,
    })),
  };
}
```

## Performance Optimization Tips

### 1. Batch Your Queries

```typescript
// ❌ Bad: N+1 queries
async function getListingsWithDetails(ids: string[]) {
  const listings = [];
  for (const id of ids) {
    const listing = await ListingCacheManager.getListing(id);
    listings.push(listing);
  }
  return listings;
}

// ✅ Good: Single batch query
async function getListingsWithDetails(ids: string[]) {
  const listingsMap = await ListingCacheManager.getListings(ids);
  return Array.from(listingsMap.values());
}
```

### 2. Pre-warm Before Peak Traffic

```typescript
// Schedule cache warming before expected peak hours
import { schedule } from 'node-cron';

// Warm cache at 8 AM daily (before peak traffic)
schedule('0 8 * * *', async () => {
  console.log('Pre-peak cache warming...');
  await ListingCacheWarmingStrategies.warmAll();
  await AggregateCacheService.refreshAllAggregates();
});
```

### 3. Use Appropriate TTL

```typescript
// Frequently changing data (prices, stock)
await ListingCacheManager.cacheListing(listing, 300); // 5 min

// Semi-static data (listings)
await ListingCacheManager.cacheListing(listing, 1800); // 30 min

// Static data (aggregates)
await ListingCacheManager.cacheAggregates(agg, 3600); // 1 hour
```

### 4. Monitor and Alert

```typescript
import { CacheMetricsService } from '../cache';

setInterval(() => {
  const health = CacheMetricsService.getHealthReport();
  
  if (health.status === 'critical') {
    // Send alert to monitoring system
    alerting.sendAlert({
      severity: 'critical',
      message: 'Cache health critical',
      issues: health.issues,
    });
  }
  
  if (health.status === 'warning') {
    // Log warning
    logger.warn('Cache health warning', { issues: health.issues });
  }
}, 5 * 60 * 1000); // Check every 5 minutes
```

## Testing

### Unit Tests

```typescript
import { ListingCacheManager } from '../cache';
import { advancedCache } from '../../../shared/cache/advanced-memory-cache';

describe('ListingCacheManager', () => {
  beforeEach(async () => {
    await advancedCache.clear();
  });
  
  it('should cache and retrieve listing', async () => {
    const listing = { id: '123', title: 'Test' } as any;
    
    await ListingCacheManager.cacheListing(listing);
    const cached = await ListingCacheManager.getListing('123');
    
    expect(cached).toEqual(listing);
  });
  
  it('should batch cache listings', async () => {
    const listings = [
      { id: '1', title: 'Test 1' },
      { id: '2', title: 'Test 2' },
    ] as any[];
    
    await ListingCacheManager.cacheListings(listings);
    const cached = await ListingCacheManager.getListings(['1', '2']);
    
    expect(cached.size).toBe(2);
    expect(cached.get('1')).toEqual(listings[0]);
  });
});
```

### Integration Tests

```typescript
describe('Cache Integration', () => {
  it('should warm cache on startup', async () => {
    await ListingCacheWarmingStrategies.warmAll();
    
    const trending = await ListingCacheManager.getTrendingListings();
    expect(trending).toBeDefined();
    expect(trending.length).toBeGreaterThan(0);
  });
  
  it('should invalidate related caches', async () => {
    const listing = await createTestListing();
    
    // Cache it
    await ListingCacheManager.cacheListing(listing);
    
    // Invalidate
    await ListingCacheManager.invalidateRelatedCaches(listing.id, {
      sellerId: listing.seller_id,
      tags: ['test'],
    });
    
    // Should be gone
    const cached = await ListingCacheManager.getListing(listing.id);
    expect(cached).toBeNull();
  });
});
```

## Troubleshooting

### Cache Not Working

1. **Check initialization**: Ensure cache warming ran on startup
2. **Verify TTL**: Check if TTL is too short
3. **Review logs**: Look for cache warnings/errors
4. **Check metrics**: Use health endpoint to verify cache is functioning

### High Memory Usage

1. **Review cache size**: Check `maxSize` configuration
2. **Adjust TTL**: Reduce TTL for frequently changing data
3. **Enable compression**: Ensure compression is enabled
4. **Monitor evictions**: Check if eviction rate is normal

### Poor Performance

1. **Check hit rate**: Should be > 70% after warming
2. **Review access patterns**: Ensure queries are cacheable
3. **Optimize warming**: Add more warming strategies
4. **Monitor access time**: Should be < 5ms average

## Support

For questions or issues with the caching system:

1. Check the main [README.md](./README.md)
2. Review cache metrics: `GET /health/cache/stats`
3. Check server logs for cache warnings
4. Review Prometheus metrics if configured

## Next Steps

1. ✅ Integrate cache initialization on server startup
2. ✅ Add health check endpoints
3. ✅ Update mutation code with smart invalidation
4. ✅ Set up monitoring and alerts
5. ✅ Configure cache warming schedules
6. ✅ Test with production-like load
7. ✅ Tune TTL values based on access patterns
8. ✅ Monitor and optimize based on metrics

