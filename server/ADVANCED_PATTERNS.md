# Advanced Patterns & Improvements

## 🎯 Overview

This document describes the advanced patterns and improvements added to the backend architecture.

## ✨ New Patterns Added

### 1. Domain Events System

**Location**: `shared/events/`

**Purpose**: Decoupled communication between domains using events

**Usage**:
```typescript
import { emitDomainEvent, DomainEventType } from '../../../shared/events';

// Emit an event
emitDomainEvent(
  DomainEventType.LISTING_CREATED,
  { listingId: '123', sellerId: '456' },
  userId
);

// Listen to events
import { domainEvents } from '../../../shared/events';

domainEvents.on(DomainEventType.LISTING_CREATED, (event) => {
  // Handle event
  console.log('Listing created:', event.payload);
});
```

**Benefits**:
- Decoupled domain communication
- Event-driven architecture support
- Easy to add event listeners
- Audit trail capability

### 2. Caching Abstraction

**Location**: `shared/cache/`

**Purpose**: Abstract caching layer with multiple implementations

**Usage**:
```typescript
import { cache, CacheKeyBuilder } from '../../../shared/cache';

// Build cache key
const key = CacheKeyBuilder
  .create()
  .domain('marketplace')
  .resource('listing')
  .id('123')
  .build(); // 'marketplace:listing:123'

// Use cache directly
await cache.set(key, listingData, 3600); // TTL: 1 hour
const data = await cache.get(key);
await cache.delete(key);

// Or use cache helper with domain strategies
import { cacheHelper } from '../../../shared/cache';

await cacheHelper.setWithStrategy('marketplace', 'listing', '123', listingData);
const cached = await cacheHelper.getWithStrategy('marketplace', 'listing', '123');
```

**Implementation**:
- `MemoryCache` - In-memory cache using Map data structure
- Automatic expiration cleanup every 5 minutes
- Configurable TTL per cache entry
- Default TTL: 1 hour (3600 seconds)

**Benefits**:
- Fast in-memory access
- No external dependencies
- Type-safe cache keys
- TTL support with automatic cleanup
- Suitable for development and single-instance deployments
- Domain-specific cache strategies
- Easy to extend with additional cache implementations if needed

**Cache Strategies**:
- Domain-specific TTL configurations
- Cache helper utilities for common patterns
- Automatic cache key building
- Support for cache invalidation patterns

### 3. Repository Pattern

**Location**: `shared/repository/`

**Purpose**: Base repository with common CRUD operations

**Usage**:
```typescript
import { BaseRepository } from '../../../shared/repository';

export class ListingRepository extends BaseRepository<Listing, string> {
  protected modelName = 'Listing';
  
  async findById(id: string): Promise<Listing | null> {
    // Implementation
  }
  
  async findAll(filters?: Record<string, unknown>): Promise<Listing[]> {
    // Implementation
  }
  
  // ... other methods
}
```

**Benefits**:
- Consistent data access pattern
- Common CRUD operations
- Easy to test
- Type-safe repositories

### 4. Request/Response Transformers

**Location**: `shared/transformers/`

**Purpose**: Transform and normalize request/response data

**Usage**:
```typescript
import { RequestTransformer, ResponseTransformer } from '../../../shared/transformers';

// In controller
const { page, limit, offset } = RequestTransformer.extractPagination(req.query);
const sort = RequestTransformer.extractSort(req.query);
const filters = RequestTransformer.extractFilters(req.query);

// Transform response
const transformed = ResponseTransformer.transformEntity(entity, ['password']);
const sanitized = ResponseTransformer.sanitize(entity);
```

**Benefits**:
- Consistent data transformation
- Request normalization
- Response sanitization
- Reusable utilities

### 5. Query Builder

**Location**: `shared/query/`

**Purpose**: Build complex queries in a type-safe way

**Usage**:
```typescript
import { createQueryBuilder } from '../../../shared/query';

const query = createQueryBuilder()
  .paginate(1, 20)
  .sort('createdAt', 'desc')
  .filter('status', 'active')
  .filter('sellerId', userId)
  .build();

// Use in service
const listings = await ListingService.findMany(query);
```

**Benefits**:
- Type-safe query building
- Fluent API
- Reusable query patterns
- Easy to extend

### 6. Enhanced Configuration Management

**Location**: `infrastructure/config/`

**Purpose**: Type-safe configuration with validation

**Usage**:
```typescript
import { loadConfig, validateEnvironment } from '../infrastructure/config';

// Load and validate config
const config = loadConfig();

// Validate environment
const env = validateEnvironment(process.env);
```

**Benefits**:
- Type-safe configuration
- Runtime validation
- Environment-specific configs
- Better error messages

### 7. API Documentation Setup

**Location**: `infrastructure/api-docs/`

**Purpose**: OpenAPI/Swagger documentation integration

**Usage**:
```typescript
import { setupSwagger } from '../infrastructure/api-docs';

// In main app
setupSwagger(router);
```

**Benefits**:
- API documentation
- Interactive API explorer
- Client code generation
- Contract testing

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────┐
│         API Layer (api/)               │
├─────────────────────────────────────────┤
│      Domain Layer (domains/)           │
│  ┌──────────────────────────────────┐  │
│  │  Controllers → Services         │  │
│  │  Services → Repositories        │  │
│  │  Services → Events              │  │
│  │  Services → Cache               │  │
│  └──────────────────────────────────┘  │
├─────────────────────────────────────────┤
│   Infrastructure Layer (infra/)        │
│  ┌──────────────────────────────────┐  │
│  │  Database → Repositories        │  │
│  │  Storage → Services              │  │
│  │  Config → Environment            │  │
│  └──────────────────────────────────┘  │
├─────────────────────────────────────────┤
│      Shared Layer (shared/)            │
│  ┌──────────────────────────────────┐  │
│  │  Events → Domain Events          │  │
│  │  Cache → Cache Abstraction      │  │
│  │  Repository → Base Repository   │  │
│  │  Transformers → Data Transform  │  │
│  │  Query → Query Builder          │  │
│  └──────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

## 🔄 Event Flow Example

```
User Action
    ↓
Controller
    ↓
Service (Business Logic)
    ↓
Repository (Data Access)
    ↓
Database
    ↓
Service emits Domain Event
    ↓
Event Listeners (Email, Analytics, etc.)
```

## 💾 Cache Strategy (Memory Cache)

```
Request
    ↓
Check Memory Cache (Map lookup)
    ↓
Cache Hit? → Return Cached Data
    ↓
Cache Miss → Query Database
    ↓
Store in Memory Cache (with TTL)
    ↓
Return Data
    ↓
Background: Clean expired entries every 5 minutes
```

**Memory Cache Features**:
- Fast Map-based storage
- Automatic TTL expiration
- Background cleanup of expired entries
- Thread-safe for single-instance deployments
- Zero external dependencies

## 🎨 Usage Examples

### Complete Service Example

```typescript
import { BaseRepository } from '../../../shared/repository';
import { cache, CacheKeyBuilder } from '../../../shared/cache';
import { emitDomainEvent, DomainEventType } from '../../../shared/events';
import { createQueryBuilder } from '../../../shared/query';

export class ListingService {
  constructor(
    private repository: ListingRepository,
    private cache: ICache = cache // Use default memory cache
  ) {}

  async findById(id: string): Promise<Listing | null> {
    const cacheKey = CacheKeyBuilder
      .create()
      .domain('marketplace')
      .resource('listing')
      .id(id)
      .build();

    // Check cache
    const cached = await this.cache.get<Listing>(cacheKey);
    if (cached) return cached;

    // Query database
    const listing = await this.repository.findById(id);
    
    // Cache result
    if (listing) {
      await this.cache.set(cacheKey, listing, 3600);
    }

    return listing;
  }

  async create(data: CreateListingDTO): Promise<Listing> {
    const listing = await this.repository.create(data);
    
    // Emit event
    emitDomainEvent(
      DomainEventType.LISTING_CREATED,
      { listingId: listing.id },
      data.sellerId
    );

    return listing;
  }
}
```

### Controller with Transformers

```typescript
import { RequestTransformer, ResponseTransformer } from '../../../shared/transformers';

export class ListingController {
  static getListings = asyncHandler(async (req: Request, res: Response) => {
    const pagination = RequestTransformer.extractPagination(req.query);
    const filters = RequestTransformer.extractFilters(req.query);
    
    const query = createQueryBuilder()
      .paginate(pagination.page, pagination.limit)
      .filters(filters)
      .build();

    const listings = await ListingService.findMany(query);
    
    const transformed = ResponseTransformer.transformEntities(listings);
    
    ApiResponseHelper.success(res, transformed);
  });
}
```

## ✅ Benefits Summary

1. **Domain Events**: Decoupled communication, event-driven architecture
2. **Memory Caching**: Fast in-memory cache with TTL, reduced database load, zero external dependencies
3. **Repository Pattern**: Consistent data access, easier testing
4. **Transformers**: Data normalization, response sanitization
5. **Query Builder**: Type-safe queries, reusable patterns
6. **Config Management**: Type-safe, validated configuration
7. **API Docs**: Self-documenting API, better developer experience

## 🚀 Next Steps

1. **Optimize Memory Cache**:
   - Add cache size limits and LRU eviction
   - Implement cache statistics and monitoring
   - Add cache warming strategies
   - Create cache invalidation patterns

2. **Add More Domain Events**:
   - Expand event types for all domains
   - Create event handlers for side effects
   - Add event persistence for audit trails

3. **Create Repository Implementations**:
   - Implement domain-specific repositories
   - Add repository caching strategies
   - Create repository test utilities

4. **Add API Documentation Decorators**:
   - Complete Swagger/OpenAPI integration
   - Add route decorators for documentation
   - Generate API client SDKs

5. **Implement Event Handlers**:
   - Create event listener services
   - Add event queue for async processing
   - Implement event retry mechanisms

6. **Add Caching Strategies Per Domain**:
   - Domain-specific cache TTLs
   - Cache invalidation on domain events
   - Cache key patterns per domain

7. **Create Query Builder Extensions**:
   - Add more query operators
   - Implement query caching
   - Add query performance monitoring

---

**These patterns provide a solid foundation for building scalable, maintainable, and performant backend applications.**

