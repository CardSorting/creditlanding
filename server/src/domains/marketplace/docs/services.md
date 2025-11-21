# Services Documentation

Complete documentation for all marketplace services.

## Overview

The marketplace domain uses **specialized services** with single responsibilities. Each service handles one specific aspect of marketplace operations.

## Core Services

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
import { ListingService } from '../services/listingService';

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
import { ListingQueryService } from '../services/listingQueryService';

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
import { PurchaseService } from '../services/purchaseService';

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
import { WalletService } from '../services/walletService';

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
import { CreditService } from '../services/creditService';
import { withTransaction } from '../utils/database';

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
import { StockService } from '../services/stockService';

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
import { TransactionService } from '../services/transactionService';
import { TRANSACTION_TYPE } from '../constants';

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
import { TagService } from '../services/tagService';

const tags = await TagService.getTags({
  search: 'design',
  limit: 20,
});
```

## Service Dependencies

```
ListingService
  ├─> StockService
  ├─> TagService
  └─> ListingQueryService (for cache invalidation)

PurchaseService
  ├─> StockService
  ├─> WalletService
  ├─> CreditService
  └─> TransactionService

WalletService
  ├─> CreditService
  ├─> TransactionService
  └─> ListingQueryService

CreditService
  └─> TransactionService
```

## Service Interaction Patterns

### Listing Creation Flow
```
ListingService.createListing()
  ├─> Validates input
  ├─> Validates ownership
  ├─> StockService.validateStockLimit()
  ├─> TagService.associateTags()
  └─> ListingQueryService.invalidateCache()
```

### Purchase Flow
```
PurchaseService.executePurchase()
  ├─> PurchaseService.validatePurchase()
  │   └─> StockService.getStockStatus()
  ├─> WalletService.ensureWallet()
  ├─> CreditService.adjustBalanceWithTransaction()
  ├─> TransactionService.recordTransaction()
  └─> StockService.decrementStock()
```

## Best Practices

1. **Use specialized services** - Each service has a clear purpose
2. **Delegate, don't duplicate** - Services delegate to each other
3. **Use transactions** - Wrap multi-step operations
4. **Validate early** - Use validators before database operations
5. **Handle errors consistently** - Use centralized error handling

---

**See Also**: [Architecture](./architecture.md) | [Service Matrix](./reference/service-matrix.md)

