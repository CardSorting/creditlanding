# Architecture

Complete architecture documentation for the marketplace domain.

## Service Architecture

The marketplace follows a **service-oriented architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Controllers Layer                         │
│  (ListingController, SellerController, TagController)       │
└──────────────────────┬──────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
┌───────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
│   Listing    │ │  Purchase   │ │   Wallet    │
│   Service    │ │   Service   │ │   Service   │
└───────┬──────┘ └──────┬──────┘ └──────┬──────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
┌───────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
│    Stock     │ │   Credit    │ │ Transaction │
│   Service    │ │   Service   │ │   Service   │
└───────┬──────┘ └──────┬──────┘ └──────┬──────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
                ┌───────▼───────┐
                │   Database     │
                │   (PostgreSQL) │
                └────────────────┘
```

## Directory Structure

```
marketplace/
├── constants.ts              # Centralized constants
├── types/
│   └── index.ts             # Centralized types
├── utils/                    # Shared utilities
│   ├── database.ts          # Transaction management
│   ├── validators.ts        # Input validation
│   ├── serviceHelpers.ts    # Common patterns
│   ├── queryBuilder.ts      # Basic query building
│   ├── advancedQueryBuilder.ts # Advanced queries
│   ├── batchOperations.ts   # Batch operations
│   ├── serviceComposition.ts # Service composition
│   ├── resultMappers.ts     # Result transformation
│   └── dropHelpers.ts       # Drop configuration
├── services/                 # Business logic
│   ├── listingService.ts    # Listing creation/orchestration
│   ├── listingQueryService.ts # Listing queries
│   ├── purchaseService.ts   # Purchase operations
│   ├── walletService.ts     # Wallet operations
│   ├── creditService.ts     # Credit operations
│   ├── stockService.ts      # Stock management
│   ├── transactionService.ts # Transaction recording
│   ├── tagService.ts        # Tag management
│   └── marketplaceService.ts # Table initialization only
├── controllers/              # HTTP handlers
│   ├── listingController.ts
│   ├── sellerController.ts
│   └── tagController.ts
├── routes/                   # Route definitions
│   └── index.ts
├── cache/                    # Caching layer
│   ├── listingCacheManager.ts
│   └── aggregateCacheService.ts
└── docs/                     # Documentation
    ├── README.md
    ├── getting-started.md
    ├── architecture.md (this file)
    └── ...
```

## Design Principles

### 1. Single Source of Truth

All constants and types are centralized:
- **Constants**: `constants.ts` - Prices, limits, statuses, error messages
- **Types**: `types/index.ts` - All TypeScript interfaces and types

### 2. Separation of Concerns

Each service has a **single, clear responsibility**:
- `ListingService`: Orchestrates listing creation
- `ListingQueryService`: Handles all queries (read-only)
- `PurchaseService`: Handles purchases
- `WalletService`: Manages wallet operations
- `CreditService`: Manages credit balances
- `StockService`: Manages stock operations

### 3. Consistency

Uniform patterns across all services:
- Same transaction handling (`withTransaction`)
- Same error handling patterns
- Same validation approach
- Same logging format

### 4. Type Safety

Full TypeScript coverage:
- Centralized types
- No `as any` casts
- Compile-time type checking

### 5. Maintainability

Easy to update and extend:
- Clear documentation
- Comprehensive examples
- Utility functions reduce boilerplate

## Service Interaction Patterns

### Listing Creation Flow

```
ListingService.createListing()
  ├─> Validates input (validators.ts)
  ├─> Validates ownership (direct query)
  ├─> ResellValidationService.validateResellEligibility()
  ├─> StockService.validateStockLimit()
  ├─> DropService.validateDropConfig() (if drop)
  ├─> TagService.associateTagsWithListing()
  └─> ListingQueryService.invalidateCache()
```

### Purchase Flow

```
PurchaseService.executePurchase()
  ├─> PurchaseService.validatePurchase()
  │   ├─> StockService.getStockStatus()
  │   └─> DropService.validateDropPurchase() (if drop)
  ├─> WalletService.ensureWallet()
  ├─> CreditService.adjustBalanceWithTransaction()
  ├─> TransactionService.recordTransaction()
  ├─> StockService.decrementStock()
  └─> DropOwnershipService.createOwnershipToken() (if drop)
```

### Credit Claim Flow

```
CreditService.claimDailyCredits()
  ├─> CreditService.validateDailyClaimEligibility()
  ├─> CreditService.adjustBalanceWithTransaction()
  └─> TransactionService.recordTransaction()
```

## Data Flow

### Listing Data

```
MarketplaceListing (database)
  └─> MarketplaceListingWithDesigns (with designs, tags, dropInfo)
      └─> API Response
```

### Wallet Data

```
CreditWallet (database)
  └─> WalletSummary (with transactions, purchases, listings)
      └─> API Response
```

## Constants and Types

### Constants (`constants.ts`)

- Price limits
- Credit claim rules
- Pagination defaults
- Status values
- Transaction types
- Error messages
- Query fragments

### Types (`types/index.ts`)

- All marketplace-related TypeScript types
- Single source of truth for type definitions

## Utilities (`utils/`)

### `database.ts`
- Transaction handling (`withTransaction`)
- Client management (`withClient`)
- JSON parsing utilities

### `validators.ts`
- Input validation functions
- Business rule validation

### `serviceHelpers.ts`
- Error handling patterns
- Parsing utilities
- Query building helpers

### `queryBuilder.ts`
- Dynamic WHERE clause building
- Parameterized queries

### `advancedQueryBuilder.ts`
- Complex queries with JOINs
- CTEs support
- Aggregations

### `batchOperations.ts`
- Batch inserts/updates/deletes
- Parallel processing

### `serviceComposition.ts`
- Compose multiple operations
- Parallel execution
- Retry logic
- Caching

### `resultMappers.ts`
- Database result transformation
- Domain model mapping

## Best Practices

1. **Use specialized services** - Don't use `MarketplaceService` for new code
2. **Delegate, don't duplicate** - Services delegate to each other
3. **Use utilities** - Leverage utilities for common patterns
4. **Validate early** - Use validators before database operations
5. **Use transactions** - Wrap multi-step operations in transactions
6. **Handle errors consistently** - Use centralized error handling

---

**See Also**: [Services](./services.md) | [Getting Started](./getting-started.md)
