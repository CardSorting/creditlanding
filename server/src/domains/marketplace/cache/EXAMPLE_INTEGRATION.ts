/**
 * Example Integration File
 * 
 * This file demonstrates how to integrate the advanced caching system
 * into your server application.
 * 
 * Copy the relevant sections to your server/src/index.ts
 */

import express from 'express';
import { 
  initializeCache, 
  shutdownCache,
  getCacheHealth,
  getCacheStats,
  forceRefreshCache,
  CacheInitResult,
} from './domains/marketplace/cache';

const app = express();
const port = process.env.PORT || 3001;

// Store cache timers for graceful shutdown
let cacheTimers: CacheInitResult['timers'];

/**
 * Initialize server with advanced caching
 */
async function startServer() {
  try {
    // 1. Initialize cache system
    console.log('🚀 Starting server with advanced caching...');
    
    const cacheResult = await initializeCache({
      enableWarming: true,              // Enable initial cache warming
      enablePeriodicWarming: true,      // Enable periodic warming
      warmingIntervalMinutes: 15,       // Warm cache every 15 minutes
      enableAggregates: true,           // Enable aggregate caching
      aggregateIntervalMinutes: 30,     // Refresh aggregates every 30 minutes
      enableMetrics: true,              // Enable metrics collection
      metricsIntervalMinutes: 5,        // Collect metrics every 5 minutes
    });

    // Store timers for shutdown
    cacheTimers = cacheResult.timers;

    // Log initialization results
    if (cacheResult.success) {
      console.log('✅ Cache initialized successfully');
    } else {
      console.warn('⚠️  Cache initialized with errors:', cacheResult.errors);
    }

    // 2. Setup health check routes (optional but recommended)
    app.get('/health/cache', (req, res) => {
      const health = getCacheHealth();
      const statusCode = health.status === 'critical' ? 503 : 200;
      res.status(statusCode).json(health);
    });

    app.get('/health/cache/stats', (req, res) => {
      const stats = getCacheStats();
      res.json(stats);
    });

    // Admin endpoint to force cache refresh (optional)
    app.post('/admin/cache/refresh', async (req, res) => {
      try {
        await forceRefreshCache();
        res.json({ success: true, message: 'Cache refreshed successfully' });
      } catch (error: any) {
        res.status(500).json({ 
          success: false, 
          error: error.message 
        });
      }
    });

    // 3. Setup periodic cache health monitoring
    setInterval(() => {
      const health = getCacheHealth();
      
      if (health.status === 'critical') {
        console.error('🚨 Cache health CRITICAL!', {
          status: health.status,
          issues: health.issues,
        });
        // TODO: Send alert to monitoring system
      } else if (health.status === 'warning') {
        console.warn('⚠️  Cache health WARNING', {
          status: health.status,
          issues: health.issues,
        });
      } else {
        console.log('✅ Cache health OK', {
          hitRate: health.metrics.hitRate,
          memoryPressure: health.metrics.memoryPressure,
        });
      }
    }, 5 * 60 * 1000); // Check every 5 minutes

    // 4. Start Express server
    app.listen(port, () => {
      console.log(`✅ Server running on port ${port}`);
      console.log(`📊 Cache health: http://localhost:${port}/health/cache`);
      console.log(`📈 Cache stats: http://localhost:${port}/health/cache/stats`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler
 */
function setupGracefulShutdown() {
  const shutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}, shutting down gracefully...`);

    try {
      // Stop cache timers
      if (cacheTimers) {
        shutdownCache(cacheTimers);
      }

      // Close server
      console.log('✅ Server shutdown complete');
      process.exit(0);
    } catch (error) {
      console.error('❌ Error during shutdown:', error);
      process.exit(1);
    }
  };

  // Handle different shutdown signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

// Start the server
startServer();
setupGracefulShutdown();

/**
 * Example Usage in Routes
 * 
 * The ListingQueryService automatically uses the new cache,
 * so your existing routes will benefit immediately:
 */

// Example: GET /api/marketplace/listings
app.get('/api/marketplace/listings', async (req, res) => {
  try {
    const { ListingQueryService } = await import('./services/listingQueryService');
    
    const result = await ListingQueryService.getListings({
      search: req.query.search as string,
      tags: req.query.tags as string[],
      sortBy: req.query.sortBy as any,
      limit: parseInt(req.query.limit as string) || 50,
      offset: parseInt(req.query.offset as string) || 0,
      enableCache: true, // Cache is enabled by default
    });

    res.json({
      listings: result.listings,
      pagination: result.pagination,
      cached: result.performance?.cacheHit || false,
      queryTime: result.performance?.queryTimeMs,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Example: GET /api/marketplace/trending
app.get('/api/marketplace/trending', async (req, res) => {
  try {
    const { AggregateCacheService } = await import('./cache/aggregateCacheService');
    
    const trending = await AggregateCacheService.getTrendingListings(50);
    
    res.json({ 
      listings: trending,
      cached: true, // Trending is always cached
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Example: GET /api/marketplace/stats
app.get('/api/marketplace/stats', async (req, res) => {
  try {
    const { AggregateCacheService } = await import('./cache/aggregateCacheService');
    
    const aggregates = await AggregateCacheService.getMarketplaceAggregates();
    
    res.json({ 
      ...aggregates,
      cached: true,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Performance Monitoring Example
 */
function logCachePerformance() {
  const stats = getCacheStats();
  
  console.log('📊 Cache Performance Report');
  console.log('─────────────────────────────');
  console.log(`Hit Rate: ${stats.current.hitRate}%`);
  console.log(`Memory Usage: ${stats.current.memoryUsageMB} MB`);
  console.log(`Memory Pressure: ${stats.current.memoryPressure}%`);
  console.log(`Total Entries: ${stats.current.totalEntries}`);
  console.log(`  - Hot: ${stats.current.hotEntries}`);
  console.log(`  - Warm: ${stats.current.warmEntries}`);
  console.log(`Avg Access Time: ${stats.current.avgAccessTimeMs} ms`);
  console.log(`Evictions: ${stats.current.evictions}`);
  console.log(`Compressions: ${stats.current.compressions}`);
  console.log('─────────────────────────────');
  
  if (stats.current.recommendations.length > 0) {
    console.log('💡 Recommendations:');
    stats.current.recommendations.forEach(rec => {
      console.log(`  - ${rec}`);
    });
  }
}

// Log performance every hour
setInterval(logCachePerformance, 60 * 60 * 1000);

export { startServer, setupGracefulShutdown };

