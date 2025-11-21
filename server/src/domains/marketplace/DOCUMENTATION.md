# Marketplace Domain - Comprehensive Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Design Principles](#design-principles)
4. [Services](#services)
5. [Utilities](#utilities)
6. [API Endpoints](#api-endpoints)
7. [Data Models](#data-models)
8. [Common Workflows](#common-workflows)
9. [Error Handling](#error-handling)
10. [Performance Considerations](#performance-considerations)
11. [Migration Guide](#migration-guide)
12. [Examples](#examples)

---

## Overview

The Marketplace Domain provides a complete marketplace system for buying and selling design sets. It includes:

- **Listing Management**: Create, query, and manage marketplace listings
- **Purchase System**: Handle purchases with transaction management
- **Wallet System**: Credit-based wallet with transactions
- **Stock Management**: Track and manage listing stock
- **Tag System**: Categorize listings with tags
- **Drop Support**: Integration with limited-time drops
- **Caching**: Performance optimization with query caching

### Key Features

- ✅ Atomic transactions for all operations
- ✅ Idempotency support for purchases
- ✅ Stock management with limits
- ✅ Reselling validation (prevents reselling while original stock exists)
- ✅ Pagination and filtering
- ✅ Full-text search
- ✅ Tag-based categorization
- ✅ Drop integration (limited-time releases)
- ✅ Query result caching
- ✅ Performance monitoring

---

## Architecture

### Service Architecture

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

### Directory Structure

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
└── cache/                    # Caching layer
    ├── listingCacheManager.ts
    └── aggregateCacheService.ts
```

---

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

---

## Services

### ListingService

**Responsibility**: Orchestrates listing creation

**Key Methods**:
- `createListing(sellerId, input)` - Create a new listing
- `getListings(params)` - Get seller's listings (delegates to ListingQueryService)

**Does NOT**:
- Handle queries (delegates to ListingQueryService)
- Handle purchases (delegates to PurchaseService)
- Manage stock directly (delegates to StockService)

**Example**:
```typescript
const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Design Set',
  priceCredits: 100,
  description: 'A great design set',
  stockLimit: 50,
});
```

### ListingQueryService

**Responsibility**: Query listings with filters, pagination, and caching

**Key Methods**:
- `getListings(params)` - Query listings with filters
- `getListingById(listingId, buyerId)` - Get single listing

**Features**:
- Pagination support
- Full-text search
- Tag filtering
- Price range filtering
- Cache management
- Performance metrics

**Example**:
```typescript
const result = await ListingQueryService.getListings({
  status: 'active',
  search: 'premium',
  tags: ['modern', 'design'],
  minPrice: 50,
  maxPrice: 500,
  limit: 20,
  offset: 0,
});
```

### PurchaseService

**Responsibility**: Handle purchase transactions

**Key Methods**:
- `executePurchase(listingId, buyerId, idempotencyKey?)` - Execute purchase
- `validatePurchase(client, listingId, buyerId)` - Validate eligibility

**Features**:
- Atomic transactions
- Idempotency support
- Stock validation
- Credit validation
- Duplicate purchase prevention

**Example**:
```typescript
const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // Optional, prevents duplicate purchases
);
```

### WalletService

**Responsibility**: Wallet management and summaries

**Key Methods**:
- `getWalletSummary(userId)` - Get complete wallet summary
- `getWallet(userId)` - Get wallet balance
- `getMyListings(userId)` - Get seller's listings
- `claimDailyCredits(userId)` - Claim daily credits (delegates to CreditService)

**Example**:
```typescript
const summary = await WalletService.getWalletSummary(userId);
// Returns: { balance, transactions, purchases, myListings }
```

### CreditService

**Responsibility**: Credit balance management

**Key Methods**:
- `adjustBalanceWithTransaction(client, userId, delta, tx)` - Adjust balance atomically
- `claimDailyCredits(client, userId)` - Claim daily credits with cooldown

**Features**:
- Atomic operations
- Daily claim cooldown (24 hours)
- Weekly claim cap (prevents abuse)
- Transaction recording

**Example**:
```typescript
await withTransaction(async (client) => {
  const wallet = await CreditService.claimDailyCredits(client, userId);
});
```

### StockService

**Responsibility**: Stock management and validation

**Key Methods**:
- `validateStockLimit(stockLimit)` - Validate stock limit
- `calculateInitialStock(stockLimit)` - Calculate initial stock
- `decrementStock(client, listingId)` - Decrement stock on purchase
- `getStockStatus(client, listingId)` - Get current stock status

**Example**:
```typescript
const stockStatus = await StockService.getStockStatus(client, listingId);
if (stockStatus.isOutOfStock) {
  throw new BadRequestError('Out of stock');
}
```

### TransactionService

**Responsibility**: Record credit transactions

**Key Methods**:
- `recordTransaction(client, userId, amount, type, description)` - Record transaction
- `getTransactions(userId, limit, client?)` - Get transaction history

**Example**:
```typescript
await TransactionService.recordTransaction(
  client,
  userId,
  100,
  TRANSACTION_TYPE.CREDIT_GRANT,
  'Daily claim'
);
```

### TagService

**Responsibility**: Tag management

**Key Methods**:
- `getTags(params)` - Query tags
- `createTag(input)` - Create new tag
- `associateTags(client, listingId, tagIds)` - Associate tags with listing

**Example**:
```typescript
const tags = await TagService.getTags({
  search: 'design',
  limit: 20,
});
```

---

## Utilities

### Database Utilities (`utils/database.ts`)

**Transaction Management**:
```typescript
import { withTransaction } from './utils/database';

await withTransaction(async (client) => {
  // All operations here are atomic
  // Automatically committed or rolled back
});
```

**JSON Parsing**:
```typescript
import { parseMetadata, stringifyMetadata } from './utils/database';

const metadata = parseMetadata(row.metadata);
const jsonString = stringifyMetadata({ key: 'value' });
```

### Validators (`utils/validators.ts`)

**Input Validation**:
```typescript
import { validatePrice, validateListingCreation } from './utils/validators';

validatePrice(priceCredits);
validateListingCreation(input);
```

### Query Builder (`utils/queryBuilder.ts`)

**Basic Query Building**:
```typescript
import { QueryBuilder } from './utils/queryBuilder';

const builder = QueryBuilder.create()
  .equals('status', 'active')
  .gte('price_credits', minPrice, true)
  .like('title', searchTerm, true);

const whereClause = builder.buildWhere();
const params = builder.getParams();
```

### Advanced Query Builder (`utils/advancedQueryBuilder.ts`)

**Complex Queries with JOINs**:
```typescript
import { AdvancedQueryBuilder } from './utils/advancedQueryBuilder';

const builder = AdvancedQueryBuilder.create()
  .select(['ml.*', 'ud.name'])
  .from('marketplace_listings', 'ml')
  .leftJoin('user_designs', 'ml.design_set_id = ud.design_set_id', 'ud')
  .equals('ml.status', 'active')
  .orderByColumn('ml.created_at', 'DESC')
  .limit(20);

const { sql, params } = builder.build();
```

### Batch Operations (`utils/batchOperations.ts`)

**Batch Inserts**:
```typescript
import { batchInsert } from './utils/batchOperations';

const inserted = await batchInsert(
  client,
  'marketplace_listings',
  listings,
  {
    columns: ['design_set_id', 'seller_id', 'title'],
    returning: 'RETURNING *',
  }
);
```

**Batch Processing**:
```typescript
import { executeBatch } from './utils/batchOperations';

const result = await executeBatch(
  items.map(item => ({
    item,
    operation: async (client, item) => {
      // Your operation
    },
  })),
  {
    continueOnError: true,
    batchSize: 100,
  }
);
```

### Service Composition (`utils/serviceComposition.ts`)

**Compose Multiple Operations**:
```typescript
import { composeServices } from './utils/serviceComposition';

const result = await composeServices(
  async (client) => await ListingService.createListing(...),
  async (client, listing) => await TagService.associateTags(...),
  async (client, listing) => await ListingCacheManager.cacheListing(...)
);
```

**Parallel Operations**:
```typescript
import { parallelServices } from './utils/serviceComposition';

const results = await parallelServices({
  wallet: async (client) => await WalletService.getWallet(...),
  listings: async (client) => await ListingService.getMyListings(...),
});
```

---

## API Endpoints

### Listings

#### GET `/api/v1/marketplace/listings`
Get marketplace listings with optional filters.

**Query Parameters**:
- `status` - Filter by status (active, sold_out, inactive)
- `sellerId` - Filter by seller ID
- `search` - Full-text search
- `tags` - Filter by tags (comma-separated)
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `sortBy` - Sort field (relevance, price, sales, created, updated)
- `sortOrder` - Sort direction (asc, desc)
- `limit` - Results per page (default: 20)
- `offset` - Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "listings": [...],
    "pagination": {
      "total": 100,
      "limit": 20,
      "offset": 0,
      "hasMore": true
    },
    "performance": {
      "queryTimeMs": 45,
      "cacheHit": false
    }
  }
}
```

#### POST `/api/v1/marketplace/listings`
Create a new marketplace listing.

**Request Body**:
```json
{
  "designSetId": "uuid",
  "title": "My Design Set",
  "description": "A great design set",
  "priceCredits": 100,
  "sellerHandle": "designer123",
  "stockLimit": 50,
  "tags": ["premium", "modern"]
}
```

**Response**: Created listing with designs

#### POST `/api/v1/marketplace/listings/:listingId/purchase`
Purchase a marketplace listing.

**Request Body**:
```json
{
  "idempotencyKey": "uuid" // Optional
}
```

**Response**: Purchase result with updated wallets

### Seller Operations

#### GET `/api/v1/marketplace/seller/wallet`
Get seller wallet information.

**Response**: Wallet balance and summary

#### GET `/api/v1/marketplace/seller/listings`
Get seller's own listings.

**Response**: Listings created by the seller

#### POST `/api/v1/marketplace/seller/credits/claim`
Claim daily free credits.

**Response**: Updated wallet balance

### Tags

#### GET `/api/v1/marketplace/tags`
Get marketplace tags.

**Query Parameters**:
- `category` - Filter by category
- `search` - Search tags
- `limit` - Results per page
- `sortBy` - Sort field
- `sortOrder` - Sort direction

#### POST `/api/v1/marketplace/tags`
Create a new tag.

**Request Body**:
```json
{
  "name": "premium",
  "displayName": "Premium",
  "category": "quality"
}
```

#### GET `/api/v1/marketplace/tags/popular`
Get popular tags.

---

## Data Models

### MarketplaceListing

```typescript
interface MarketplaceListing {
  id: string;
  design_set_id: string;
  seller_id: string;
  seller_handle?: string | null;
  title: string;
  description?: string | null;
  price_credits: number;
  status: ListingStatus;
  total_sales: number;
  stock_limit?: number | null;
  stock_available?: number | null;
  is_drop?: boolean;
  drop_start_time?: Date | null;
  drop_end_time?: Date | null;
  drop_status?: 'upcoming' | 'live' | 'ended' | null;
  drop_teaser?: string | null;
  drop_collection_name?: string | null;
  drop_rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  drop_traits?: Array<{ trait_type: string; value: string }> | null;
  created_at: Date;
  updated_at: Date;
}
```

### MarketplaceListingWithDesigns

Extends `MarketplaceListing` with:
- `designs: ListingDesignPreview[]` - Design previews
- `purchased?: boolean` - Whether buyer has purchased
- `tags?: Tag[]` - Associated tags
- `dropInfo?: DropInfo` - Drop information (if applicable)

### CreditWallet

```typescript
interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
}
```

### CreditTransaction

```typescript
interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  description?: string | null;
  related_listing_id?: string | null;
  counterparty_id?: string | null;
  created_at: Date;
}
```

### MarketplacePurchase

```typescript
interface MarketplacePurchase {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  design_set_id: string;
  credits_spent: number;
  created_at: Date;
}
```

### WalletSummary

```typescript
interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: MarketplaceListingWithDesigns[];
}
```

---

## Common Workflows

### Creating a Listing

1. Validate input (price, stock limit, required fields)
2. Check design set ownership
3. Validate reselling eligibility (if purchased)
4. Check for existing active listing
5. Create listing in database
6. Associate tags
7. Cache listing
8. Return created listing

### Purchasing a Listing

1. Validate listing exists and is active
2. Check buyer is not the seller
3. Check stock availability
4. Check buyer hasn't already purchased
5. Check buyer has sufficient credits
6. Check idempotency (if provided)
7. Debit buyer credits
8. Credit seller credits
9. Record transaction
10. Create purchase record
11. Decrement stock (if limited)
12. Update listing status (if out of stock)
13. Invalidate caches
14. Return purchase result

### Claiming Daily Credits

1. Ensure wallet exists
2. Check cooldown (24 hours)
3. Check weekly cap
4. Grant credits
5. Record transaction
6. Return updated wallet

### Querying Listings

1. Check cache (if enabled)
2. Build query with filters
3. Execute query
4. Map results
5. Cache results (if enabled)
6. Return paginated results

---

## Error Handling

### Error Types

- `BadRequestError` - Invalid input or business rule violation
- `NotFoundError` - Resource not found
- `UnauthorizedError` - Authentication required
- `InternalServerError` - Unexpected server error

### Common Error Messages

Defined in `constants.ts`:
- `LISTING_NOT_FOUND`
- `LISTING_NOT_ACTIVE`
- `OUT_OF_STOCK`
- `INSUFFICIENT_CREDITS`
- `ALREADY_PURCHASED`
- `CANNOT_PURCHASE_OWN_LISTING`
- `DAILY_CLAIM_COOLDOWN`
- `WEEKLY_CLAIM_CAP_REACHED`

### Error Handling Pattern

```typescript
try {
  const result = await PurchaseService.executePurchase(...);
} catch (error) {
  if (error instanceof NotFoundError) {
    // Handle not found
  } else if (error instanceof BadRequestError) {
    // Handle validation error
  } else {
    // Handle unexpected error
    throw error;
  }
}
```

---

## Performance Considerations

### Caching

- Query results cached for 5 minutes (configurable)
- Cache keys based on query parameters
- Automatic cache invalidation on updates

### Pagination

- Default limit: 20 items
- Maximum limit: 500 items
- Offset-based pagination
- Total count included in response

### Database Indexes

- `idx_marketplace_status` - Status filtering
- `idx_marketplace_seller` - Seller filtering
- `idx_credit_tx_user` - Transaction queries
- `idx_design_purchases_buyer` - Purchase queries
- `ux_design_purchases_unique` - Prevent duplicate purchases
- `ux_active_listing_once` - One active listing per design set/seller

### Query Optimization

- Use `ListingQueryService` for all queries (optimized)
- Use batch operations for bulk inserts/updates
- Use parallel services for independent operations
- Use CTEs for complex queries

---

## Migration Guide

### From Legacy MarketplaceService

All legacy methods have been removed. Use specialized services:

| Legacy Method | New Service |
|--------------|-------------|
| `MarketplaceService.getListings()` | `ListingQueryService.getListings()` |
| `MarketplaceService.createListing()` | `ListingService.createListing()` |
| `MarketplaceService.purchaseListing()` | `PurchaseService.executePurchase()` |
| `MarketplaceService.getWalletSummary()` | `WalletService.getWalletSummary()` |
| `MarketplaceService.claimDailyCredits()` | `CreditService.claimDailyCredits()` |

See `MIGRATION_GUIDE.md` for detailed migration instructions.

---

## Examples

### Basic Examples

See `EXAMPLES.md` for basic usage examples.

### Advanced Examples

See `EXAMPLES_ADVANCED.md` for:
- Advanced query building
- Batch operations
- Service composition
- Caching strategies
- Retry logic

### Quick Start

```typescript
// Create a listing
const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Design Set',
  priceCredits: 100,
});

// Query listings
const result = await ListingQueryService.getListings({
  status: 'active',
  limit: 20,
});

// Purchase a listing
const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId
);

// Get wallet summary
const wallet = await WalletService.getWalletSummary(userId);
```

---

## Additional Resources

### Core Documentation
- **[DOCUMENTATION.md](./DOCUMENTATION.md)** - This file - Comprehensive guide
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Detailed service architecture
- **[SERVICE_MATRIX.md](./SERVICE_MATRIX.md)** - Quick service reference

### Examples & Guides
- **[EXAMPLES.md](./EXAMPLES.md)** - Basic usage examples
- **[EXAMPLES_ADVANCED.md](./EXAMPLES_ADVANCED.md)** - Advanced utilities examples
- **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Migration from legacy code

### Technical Details
- **[utils/README.md](./utils/README.md)** - Utility documentation
- **[IMPROVEMENTS_COMPLETE.md](./IMPROVEMENTS_COMPLETE.md)** - Refactoring summary
- **[LEGACY_REMOVAL.md](./LEGACY_REMOVAL.md)** - Legacy code removal notes

### Cache & Performance
- **[cache/README.md](./cache/README.md)** - Caching documentation
- **[cache/INTEGRATION_GUIDE.md](./cache/INTEGRATION_GUIDE.md)** - Cache integration guide

---

## Quick Links

### Getting Started
1. Read [Quick Start](#quick-start) section
2. Review [Common Workflows](#common-workflows)
3. Check [Examples](#examples) for code samples

### For Developers
1. Understand [Architecture](#architecture)
2. Review [Services](#services) responsibilities
3. Use [Utilities](#utilities) for common patterns

### For API Consumers
1. Review [API Endpoints](#api-endpoints)
2. Check [Data Models](#data-models)
3. Understand [Error Handling](#error-handling)

---

## Version History

- **v2.0** (Current) - Complete refactoring with specialized services, advanced utilities, comprehensive documentation
- **v1.0** - Initial marketplace implementation

---

*Last Updated: December 2024*

