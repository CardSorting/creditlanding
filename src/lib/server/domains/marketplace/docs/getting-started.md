# Getting Started

## Overview

The Marketplace Domain provides a complete marketplace system for buying and selling design sets. It includes:

- **Listing Management**: Create, query, and manage marketplace listings
- **Purchase System**: Handle purchases with transaction management
- **Wallet System**: Credit-based wallet with transactions
- **Stock Management**: Track and manage listing stock
- **Tag System**: Categorize listings with tags
- **Drop Support**: Integration with limited-time drops
- **Caching**: Performance optimization with query caching

## Key Features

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

## Quick Start

### Creating a Listing

```typescript
import { ListingService } from '../services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Design Set',
  priceCredits: 100,
  description: 'A great design set',
});
```

### Querying Listings

```typescript
import { ListingQueryService } from '../services/listingQueryService';

const result = await ListingQueryService.getListings({
  status: 'active',
  limit: 20,
  offset: 0,
  search: 'design',
});
```

### Making a Purchase

```typescript
import { PurchaseService } from '../services/purchaseService';

const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // optional
);
```

### Getting Wallet Summary

```typescript
import { WalletService } from '../services/walletService';

const wallet = await WalletService.getWalletSummary(userId);
```

## Directory Structure

```
marketplace/
├── constants.ts          # Centralized constants
├── types/
│   └── index.ts         # Centralized types
├── utils/               # Shared utilities
├── services/            # Business logic services
├── controllers/         # API handlers
├── routes/              # Route definitions
└── docs/                # Documentation
```

## Next Steps

1. **Understand the Architecture** → Read [Architecture](./architecture.md)
2. **Learn about Services** → Read [Services](./services.md)
3. **See Examples** → Browse [Examples](./examples/)
4. **Check API Reference** → Read [API Reference](./api-reference.md)

## Common Patterns

### Using Transactions

```typescript
import { withTransaction } from '../utils/database';

await withTransaction(async (client) => {
  // Your database operations
  // Transaction automatically committed or rolled back
});
```

### Using Validators

```typescript
import { validatePrice, validateListingCreation } from '../utils/validators';

validatePrice(priceCredits);
validateListingCreation(input);
```

## Design Principles

1. **Single Source of Truth**: Constants and types centralized
2. **Separation of Concerns**: Each service handles one domain
3. **Consistency**: Uniform patterns across all services
4. **Type Safety**: TypeScript ensures correctness
5. **Maintainability**: Easy to update and extend

---

**Next**: [Architecture](./architecture.md) | [Examples](./examples/basic.md)

