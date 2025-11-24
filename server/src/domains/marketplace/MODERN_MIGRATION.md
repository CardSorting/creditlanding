# Modern Marketplace Services Migration Guide

## Overview

The marketplace domain has been migrated to use modern, world-class services organized in a dedicated namespace to avoid collisions with legacy code.

## Modern Namespace

All modern services are available via the `ModernMarketplace` namespace:

```typescript
import { ModernMarketplace } from '../domains/marketplace/modern';
```

## Available Services

### Security & Resilience
- `ModernMarketplace.rateLimiter` - AdvancedRateLimiter
- `ModernMarketplace.fraudDetection` - FraudDetectionService
- `ModernMarketplace.circuitBreaker` - CircuitBreakerManager
- `ModernMarketplace.audit` - AuditLogger

### Observability
- `ModernMarketplace.tracing` - TracingService
- `ModernMarketplace.health` - HealthCheckService
- `ModernMarketplace.analytics` - AnalyticsService

### User Experience
- `ModernMarketplace.autocomplete` - SearchAutocompleteService
- `ModernMarketplace.recommendations` - RecommendationEngine

### Infrastructure
- `ModernMarketplace.messageQueue` - MarketplaceMessageQueue
- `ModernMarketplace.abTesting` - ABTestingService
- `ModernMarketplace.events` - MarketplaceEventPublisher

## Migration Examples

### Before (Direct Import - Still Works)

```typescript
import { AdvancedRateLimiter } from '../domains/marketplace/services/rateLimiter';
import { FraudDetectionService } from '../domains/marketplace/services/fraudDetectionService';

const result = await AdvancedRateLimiter.checkUserRateLimit(userId, 'purchase');
const score = await FraudDetectionService.analyzePurchase(purchase, buyerId, signals);
```

### After (Modern Namespace - Recommended)

```typescript
import { ModernMarketplace } from '../domains/marketplace/modern';

const result = await ModernMarketplace.rateLimiter.checkUserRateLimit(userId, 'purchase');
const score = await ModernMarketplace.fraudDetection.analyzePurchase(purchase, buyerId, signals);
```

## Benefits

1. **No Conflicts** - Modern namespace prevents collisions with legacy code
2. **Clear Separation** - Easy to identify modern vs legacy services
3. **Type Safe** - Full TypeScript support
4. **Complete** - All services fully implemented (no placeholders)
5. **Organized** - Single namespace for all modern services

## Core Domain Services

Core domain services (ListingService, PurchaseService, WalletService, etc.) remain unchanged and should be imported directly:

```typescript
// Core domain services - import directly
import { ListingService } from '../domains/marketplace/services/listingService';
import { PurchaseService } from '../domains/marketplace/services/purchaseService';
import { WalletService } from '../domains/marketplace/services/walletService';
```

## Initialization

Initialize modern services during app startup:

```typescript
import { initializeMarketplace } from '../domains/marketplace';

await initializeMarketplace();
```

This initializes:
- Event consumers
- Rate limiter
- Message queue
- Search autocomplete index

## Backward Compatibility

Direct imports from `services/` directory still work for backward compatibility:

```typescript
// Still works (backward compatible)
import { AdvancedRateLimiter } from '../domains/marketplace/services/rateLimiter';
```

However, using the `ModernMarketplace` namespace is recommended for new code.

## File Structure

```
domains/marketplace/
├── modern/                    # Modern namespace
│   ├── index.ts              # Modern services exports
│   ├── services.ts           # Re-exports
│   └── README.md             # Documentation
├── services/                  # All services (core + modern)
│   ├── listingService.ts     # Core domain service
│   ├── rateLimiter.ts        # Modern service
│   ├── fraudDetectionService.ts  # Modern service
│   └── ...
└── index.ts                   # Main exports (includes ModernMarketplace)
```

## Next Steps

1. Update new code to use `ModernMarketplace` namespace
2. Gradually migrate existing code to use modern namespace
3. Keep core domain services as direct imports
4. Use modern namespace for all world-class services

