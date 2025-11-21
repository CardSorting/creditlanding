# Marketplace Service Responsibility Matrix

## Quick Reference: Which Service Does What?

| Operation | Service | Method |
|-----------|---------|--------|
| **Create Listing** | `ListingService` | `createListing()` |
| **Query Listings** | `ListingQueryService` | `getListings()` |
| **Purchase Listing** | `PurchaseService` | `executePurchase()` |
| **Get Wallet Summary** | `WalletService` | `getWalletSummary()` |
| **Adjust Credits** | `CreditService` | `adjustBalance()` |
| **Claim Daily Credits** | `CreditService` | `claimDailyCredits()` |
| **Record Transaction** | `TransactionService` | `recordTransaction()` |
| **Get Transactions** | `TransactionService` | `getTransactions()` |
| **Check Stock** | `StockService` | `getStockStatus()` |
| **Validate Resell** | `ResellValidationService` | `validateResellEligibility()` |
| **Manage Tags** | `TagService` | `getTags()`, `associateTagsWithListing()` |

## Service Dependencies

```
ListingService
  ├─> ResellValidationService
  ├─> StockService
  ├─> TagService
  ├─> DropService (for drops)
  └─> ListingQueryService (for cache)

PurchaseService
  ├─> StockService
  ├─> WalletService
  ├─> CreditService
  ├─> TransactionService
  └─> DropService (for drops)

WalletService
  ├─> CreditService
  ├─> TransactionService
  └─> ListingQueryService

CreditService
  └─> TransactionService
```

## When to Use Which Service

### Creating a Listing
✅ **Use**: `ListingService.createListing()`  
❌ **Don't use**: `MarketplaceService.createListing()` (deprecated)

### Querying Listings
✅ **Use**: `ListingQueryService.getListings()` (for pagination)  
⚠️ **Legacy**: `ListingService.getListings()` (deprecated, no pagination)

### Making a Purchase
✅ **Use**: `PurchaseService.executePurchase()`  
❌ **Don't use**: `MarketplaceService.purchaseListing()` (deprecated)

### Getting Wallet Info
✅ **Use**: `WalletService.getWalletSummary()`  
❌ **Don't use**: `MarketplaceService.getWalletSummary()` (deprecated)

### Adjusting Credits
✅ **Use**: `CreditService.adjustBalanceWithTransaction()`  
❌ **Don't use**: Direct wallet updates

### Claiming Daily Credits
✅ **Use**: `CreditService.claimDailyCredits()`  
❌ **Don't use**: `MarketplaceService.claimDailyCredits()` (deprecated)

## Common Patterns

### Pattern 1: Create Listing
```typescript
import { ListingService } from './services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: '...',
  title: '...',
  priceCredits: 100,
  // ... other fields
});
```

### Pattern 2: Query Listings
```typescript
import { ListingQueryService } from './services/listingQueryService';

const result = await ListingQueryService.getListings({
  status: 'active',
  limit: 20,
  offset: 0,
});
```

### Pattern 3: Purchase Listing
```typescript
import { PurchaseService } from './services/purchaseService';

const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);
```

### Pattern 4: Get Wallet Summary
```typescript
import { WalletService } from './services/walletService';

const summary = await WalletService.getWalletSummary(userId);
```

## Migration Checklist

- [ ] Replace `MarketplaceService.createListing()` → `ListingService.createListing()`
- [ ] Replace `MarketplaceService.purchaseListing()` → `PurchaseService.executePurchase()`
- [ ] Replace `MarketplaceService.getWalletSummary()` → `WalletService.getWalletSummary()`
- [ ] Replace `MarketplaceService.claimDailyCredits()` → `CreditService.claimDailyCredits()`
- [ ] Replace `ListingService.getListings()` → `ListingQueryService.getListings()` (for pagination)

