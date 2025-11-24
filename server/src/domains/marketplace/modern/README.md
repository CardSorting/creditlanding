# Modern Marketplace Services

> **World-class marketplace services with complete functionality, separated from legacy code**

## Overview

This directory contains modern, world-class marketplace services that are fully implemented and production-ready. These services are organized in a modern namespace to avoid collisions with legacy code.

## Import Pattern

### Recommended: Use Modern Namespace

```typescript
import { ModernMarketplace } from '../domains/marketplace/modern';

// Use services via namespace
const rateLimit = ModernMarketplace.rateLimiter.checkUserRateLimit(...);
const fraudScore = await ModernMarketplace.fraudDetection.analyzePurchase(...);
const recommendations = await ModernMarketplace.recommendations.getHybridRecommendations(...);
```

### Alternative: Direct Imports

```typescript
import {
  AdvancedRateLimiter,
  FraudDetectionService,
  RecommendationEngine,
} from '../domains/marketplace/modern';
```

## Available Services

### Security & Resilience
- `rateLimiter` - AdvancedRateLimiter
- `fraudDetection` - FraudDetectionService
- `circuitBreaker` - CircuitBreakerManager
- `audit` - AuditLogger

### Observability
- `tracing` - TracingService
- `health` - HealthCheckService
- `analytics` - AnalyticsService

### User Experience
- `autocomplete` - SearchAutocompleteService
- `recommendations` - RecommendationEngine

### Infrastructure
- `messageQueue` - MarketplaceMessageQueue
- `abTesting` - ABTestingService
- `events` - MarketplaceEventPublisher

## Benefits

1. **No Conflicts** - Modern namespace prevents collisions with legacy code
2. **Clear Separation** - Easy to identify modern vs legacy services
3. **Type Safe** - Full TypeScript support
4. **Complete** - All services fully implemented (no placeholders)

## Migration

When migrating from legacy code:

```typescript
// Old (legacy) - REMOVED
// MarketplaceService has been removed. Use specialized services instead.

// New (modern)
import { ModernMarketplace } from './modern';
// or
import { ListingService } from './services/listingService'; // Core domain service
```

## Initialization

Initialize modern services during app startup:

```typescript
import { initializeMarketplace } from '../domains/marketplace';

await initializeMarketplace();
```

