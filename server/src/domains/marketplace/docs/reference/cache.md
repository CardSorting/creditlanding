# Marketplace Advanced Caching System

A comprehensive, scalable in-memory caching infrastructure designed for high-performance marketplace listing operations without Redis dependency.

## Features

### 🚀 Multi-Layer Cache Architecture
- **Hot Cache**: Frequently accessed data (30% of memory, 20% of entries)
- **Warm Cache**: Less frequently accessed data
- **Automatic Promotion**: Smart promotion from warm to hot based on access patterns
- **LRU Eviction**: Least recently used items evicted when memory is full

### 🗜️ Advanced Optimization
- **Compression**: Automatic compression for entries > 10KB
- **Bloom Filters**: Quick existence checks to reduce cache misses
- **Adaptive TTL**: TTL adjusts based on access frequency (up to 2x base TTL)
- **Early Expiration Jitter**: 10% randomization to prevent thundering herd

### 📊 Comprehensive Monitoring
- **Real-time Metrics**: Hit rate, memory usage, access times
- **Health Checks**: Automatic health status (healthy/warning/critical)
- **Performance Tracking**: Historical metrics with recommendations
- **Prometheus Export**: Ready for external monitoring systems

### 🔄 Smart Cache Warming
- **Trending Listings**: Pre-warm based on recent sales
- **Popular Tags**: Cache top listings by popular tags
- **Active Sellers**: Cache recently active seller listings
- **Aggregates**: Pre-compute expensive marketplace statistics
- **Scheduled Warming**: Automatic periodic refresh (configurable interval)

### 🎯 Targeted Invalidation
- **Single Listing**: Invalidate specific listing cache
- **Seller Listings**: Invalidate all listings for a seller
- **Tag-based**: Invalidate listings by tag
- **Smart Invalidation**: Auto-invalidate related caches on updates

## Architecture

```
┌─────────────────────────────────────────────────┐
│         Application Layer                        │
│  (ListingService, QueryService, etc.)           │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────┐
│      ListingCacheManager                        │
│  - Single/Batch operations                      │
│  - Query result caching                         │
│  - Trending/Popular caching                     │
│  - Smart invalidation                           │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────┐
│      AdvancedMemoryCache                        │
│  ┌────────────┐        ┌────────────┐          │
│  │ Hot Cache  │  ◄───► │ Warm Cache │          │
│  │  (30% mem) │        │  (70% mem) │          │
│  └────────────┘        └────────────┘          │
│         │                     │                 │
│         └──────┬──────────────┘                 │
│                ▼                                │
│         Bloom Filter                            │
│         LRU Eviction                            │
│         Compression                             │
└─────────────────────────────────────────────────┘
```

## Usage

### Basic Operations

```typescript
import { ListingCacheManager } from './cache';

// Cache a single listing
await ListingCacheManager.cacheListing(listing);

// Get a single listing
const listing = await ListingCacheManager.getListing(listingId);

// Cache query results
await ListingCacheManager.cacheQueryResult(params, result);

// Get cached query results
const result = await ListingCacheManager.getQueryResult(params);
```

### Batch Operations

```typescript
// Cache multiple listings at once (efficient)
await ListingCacheManager.cacheListings(listings);

// Get multiple listings (efficient)
const listingsMap = await ListingCacheManager.getListings(listingIds);
```

### Trending & Popular

```typescript
// Cache trending listings
await ListingCacheManager.cacheTrendingListings(listings);

// Get trending listings
const trending = await ListingCacheManager.getTrendingListings();

// Cache popular by tag
await ListingCacheManager.cachePopularByTag('modern', listings);

// Get popular by tag
const popular = await ListingCacheManager.getPopularByTag('modern');
```

### Invalidation

```typescript
// Invalidate single listing
await ListingCacheManager.invalidateListing(listingId);

// Invalidate seller's listings
await ListingCacheManager.invalidateSellerListings(sellerId);

// Smart invalidation with related caches
await ListingCacheManager.invalidateRelatedCaches(listingId, {
  status: 'active',
  sellerId: 'seller-123',
  tags: ['modern', 'minimal'],
});
```

### Cache Warming

```typescript
import { ListingCacheWarmingStrategies } from './cache';

// Warm all caches
await ListingCacheWarmingStrategies.warmAll();

// Warm specific strategy
await ListingCacheWarmingStrategies.warmTrendingListings();

// Schedule periodic warming (every 15 minutes)
const timer = ListingCacheWarmingStrategies.schedulePeriodicWarming(15);
```

### Aggregates

```typescript
import { AggregateCacheService } from './cache';

// Get marketplace aggregates
const aggregates = await AggregateCacheService.getMarketplaceAggregates();

// Get trending with force refresh
const trending = await AggregateCacheService.getTrendingListings(50, true);

// Get popular by tag
const popular = await AggregateCacheService.getPopularByTag('modern', 20);

// Schedule periodic aggregate refresh
const timer = AggregateCacheService.schedulePeriodicRefresh(30);
```

### Metrics & Monitoring

```typescript
import { CacheMetricsService } from './cache';

// Get current metrics
const metrics = CacheMetricsService.getCurrentMetrics();
console.log('Hit Rate:', metrics.hitRate);
console.log('Memory Usage:', metrics.memoryUsageMB);

// Get health report
const health = CacheMetricsService.getHealthReport();
console.log('Status:', health.status); // healthy/warning/critical
console.log('Issues:', health.issues);

// Get aggregated metrics over last hour
const aggregated = CacheMetricsService.getAggregatedMetrics(60);

// Export for Prometheus
const prometheusMetrics = CacheMetricsService.exportMetricsForPrometheus();

// Start automatic metrics collection (every 5 minutes)
const timer = CacheMetricsService.startMetricsCollection(5);
```

## Configuration

### Advanced Memory Cache

```typescript
import { AdvancedMemoryCache } from './cache';

const customCache = new AdvancedMemoryCache({
  maxSize: 500 * 1024 * 1024,        // 500MB total
  maxEntries: 10000,                  // Max 10k entries
  hotCacheSize: 150 * 1024 * 1024,   // 150MB for hot cache
  hotCacheEntries: 2000,              // Max 2k hot entries
  defaultTTL: 3600,                   // 1 hour default
  compressionThreshold: 10 * 1024,    // Compress > 10KB
  enableCompression: true,
  enableBloomFilter: true,
  adaptiveTTL: true,
  earlyExpirationJitter: 0.1,        // 10% jitter
});
```

## Performance Characteristics

### Memory Usage
- **Default**: 500MB total (150MB hot, 350MB warm)
- **Per Entry**: ~100-200 bytes overhead + data size
- **Compression**: ~50-70% reduction for JSON data

### Access Times
- **Hot Cache**: < 1ms average
- **Warm Cache**: < 2ms average
- **Cache Miss**: 20-50ms (database query)

### Hit Rates
- **Target**: > 80% for production workloads
- **Cold Start**: 30-50% (improves with warming)
- **Warm Cache**: 70-90% (after periodic warming)

## Best Practices

### 1. Use Batch Operations
```typescript
// ❌ Bad: Multiple individual gets
for (const id of ids) {
  await cache.getListing(id);
}

// ✅ Good: Single batch get
const listings = await cache.getListings(ids);
```

### 2. Implement Cache Warming
```typescript
// On server startup
await ListingCacheWarmingStrategies.warmAll();

// Schedule periodic warming
ListingCacheWarmingStrategies.schedulePeriodicWarming(15);
```

### 3. Use Smart Invalidation
```typescript
// ❌ Bad: Invalidate everything
await ListingCacheManager.invalidateAllQueries();

// ✅ Good: Targeted invalidation
await ListingCacheManager.invalidateRelatedCaches(listingId, changes);
```

### 4. Monitor Cache Health
```typescript
// Check health periodically
setInterval(async () => {
  const health = CacheMetricsService.getHealthReport();
  if (health.status === 'critical') {
    logger.error('Cache health critical', { health });
    // Take action: increase size, reduce TTL, etc.
  }
}, 5 * 60 * 1000); // Every 5 minutes
```

### 5. Configure TTL Appropriately
```typescript
// Frequently changing data: shorter TTL
await cache.cacheListing(listing, 300); // 5 minutes

// Static data: longer TTL
await cache.cacheListing(listing, 3600); // 1 hour

// Critical data: adaptive TTL (automatic)
await cache.cacheListing(listing); // Uses adaptive TTL
```

## Troubleshooting

### High Memory Pressure
**Symptoms**: Memory pressure > 90%, frequent evictions

**Solutions**:
1. Increase `maxSize` configuration
2. Reduce TTL values
3. Enable compression if not already enabled
4. Review cache warming strategies (may be caching too much)

### Low Hit Rate
**Symptoms**: Hit rate < 50%, many cache misses

**Solutions**:
1. Implement cache warming for popular queries
2. Increase TTL for frequently accessed data
3. Review access patterns to identify missing warm strategies
4. Ensure queries are cacheable (consistent parameters)

### High Eviction Rate
**Symptoms**: Evictions > 50% of total entries

**Solutions**:
1. Increase cache size
2. Optimize entry sizes (use compression)
3. Review TTL settings
4. Identify and exclude rarely accessed queries

### Slow Access Times
**Symptoms**: Average access time > 10ms

**Solutions**:
1. Review hot cache promotion logic
2. Check for large uncompressed entries
3. Verify bloom filter is enabled
4. Consider increasing hot cache size

## Migration Guide

### From Basic Memory Cache

```typescript
// Before
import { cache } from '../../../shared/cache';
await cache.set(key, value, ttl);
const value = await cache.get(key);

// After
import { ListingCacheManager } from './cache';
await ListingCacheManager.cacheListing(listing, ttl);
const listing = await ListingCacheManager.getListing(listingId);
```

### From Redis

The advanced memory cache provides similar performance characteristics to Redis for single-instance deployments:

- **Pros**: No external dependency, lower latency, easier setup
- **Cons**: No multi-instance sharing (use for single-instance deployments)

```typescript
// Redis style
await redis.set(key, JSON.stringify(value), 'EX', ttl);
const value = JSON.parse(await redis.get(key));

// Memory cache style
await cache.cacheListing(value, ttl);
const value = await cache.getListing(id);
```

## API Reference

See type definitions in:
- `listingCacheManager.ts` - Core cache operations
- `cacheWarmingStrategies.ts` - Warming strategies
- `cacheMetrics.ts` - Metrics and monitoring
- `aggregateCacheService.ts` - Aggregate operations

## License

Part of the marketplace platform internal infrastructure.

