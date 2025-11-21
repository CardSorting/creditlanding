# Marketplace Domain

A well-organized marketplace system with clear service boundaries and centralized utilities.

> 📚 **For comprehensive documentation**, see [`docs/README.md`](./docs/README.md) - Complete organized documentation covering architecture, services, APIs, workflows, and examples.

## Quick Start

### Creating a Listing
```typescript
import { ListingService } from './services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Design Set',
  priceCredits: 100,
  description: 'A great design set',
});
```

### Querying Listings
```typescript
import { ListingQueryService } from './services/listingQueryService';

const result = await ListingQueryService.getListings({
  status: 'active',
  limit: 20,
  offset: 0,
  search: 'design',
});
```

### Making a Purchase
```typescript
import { PurchaseService } from './services/purchaseService';

const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // optional
);
```

## Directory Structure

```
marketplace/
├── constants.ts          # Centralized constants
├── types/
│   └── index.ts         # Centralized types
├── utils/               # Shared utilities
│   ├── database.ts      # Database operations
│   ├── validators.ts    # Validation logic
│   ├── serviceHelpers.ts # Common patterns
│   ├── queryBuilder.ts  # Query building
│   ├── resultMappers.ts # Result mapping
│   └── dropHelpers.ts   # Drop configuration
├── services/            # Business logic services
│   ├── listingService.ts
│   ├── listingQueryService.ts
│   ├── purchaseService.ts
│   ├── walletService.ts
│   ├── creditService.ts
│   └── ...
├── controllers/         # API handlers
└── routes/             # Route definitions
```

## Key Concepts

### Service Responsibilities
Each service has a **single, clear responsibility**:
- **ListingService**: Orchestrates listing creation
- **ListingQueryService**: Handles all queries
- **PurchaseService**: Handles purchases
- **WalletService**: Manages wallet operations
- **CreditService**: Manages credit balances
- **StockService**: Manages stock operations

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed service boundaries.

### Constants and Types
- **`constants.ts`**: All constants (prices, limits, statuses, errors)
- **`types/index.ts`**: All TypeScript types

### Utilities
- **`database.ts`**: Transaction handling, JSON parsing
- **`validators.ts`**: Input validation
- **`serviceHelpers.ts`**: Common patterns (parsing, error handling)
- **`queryBuilder.ts`**: Dynamic query building
- **`dropHelpers.ts`**: Drop configuration logic

## Common Patterns

### Using Transactions
```typescript
import { withTransaction } from './utils/database';

await withTransaction(async (client) => {
  // Your database operations
  // Transaction automatically committed or rolled back
});
```

### Using Validators
```typescript
import { validatePrice, validateListingCreation } from './utils/validators';

validatePrice(priceCredits);
validateListingCreation(input);
```

### Using Query Builder
```typescript
import { QueryBuilder } from './utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true); // optional

const whereClause = builder.buildWhere();
const params = builder.getParams();
```

## Migration from Legacy Code

### Legacy Code Removed ✅

All legacy `MarketplaceService` business logic methods have been removed. Only `initializeTables()` remains for database initialization.

### Current Pattern (Specialized Services)
```typescript
// ✅ Use specialized services
await ListingService.createListing(...);
await PurchaseService.executePurchase(...);
await ListingQueryService.getListings(...);
await WalletService.getWalletSummary(...);
await CreditService.claimDailyCredits(...);
```

See [SERVICE_MATRIX.md](./SERVICE_MATRIX.md) for complete migration guide.

## Documentation

📚 **All documentation is now organized in the [`docs/`](./docs/) directory:**

- **[docs/README.md](./docs/README.md)** ⭐ - **Documentation index** - Start here for organized documentation
- **[docs/getting-started.md](./docs/getting-started.md)** - Quick start guide
- **[docs/architecture.md](./docs/architecture.md)** - Architecture and design
- **[docs/services.md](./docs/services.md)** - Service documentation
- **[docs/api-reference.md](./docs/api-reference.md)** - API endpoints
- **[docs/data-models.md](./docs/data-models.md)** - Data structures
- **[docs/utilities.md](./docs/utilities.md)** - Utility functions
- **[docs/examples/](./docs/examples/)** - Code examples
- **[docs/guides/](./docs/guides/)** - Guides and workflows
- **[docs/reference/](./docs/reference/)** - Quick reference

### Legacy Documentation (Still Available)

- **[DOCUMENTATION.md](./DOCUMENTATION.md)** - Comprehensive single-file documentation (legacy)
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Architecture details (moved to docs/)
- **[SERVICE_MATRIX.md](./SERVICE_MATRIX.md)** - Service matrix (moved to docs/reference/)
- **[EXAMPLES.md](./EXAMPLES.md)** - Examples (moved to docs/examples/)
- **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Migration guide (moved to docs/guides/)

## Design Principles

1. **Single Source of Truth**: Constants and types centralized
2. **Separation of Concerns**: Each service handles one domain
3. **Consistency**: Uniform patterns across all services
4. **Type Safety**: TypeScript ensures correctness
5. **Maintainability**: Easy to update and extend

