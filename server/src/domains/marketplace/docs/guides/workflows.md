# Common Workflows

Step-by-step workflows for major marketplace operations.

## Creating a Listing

### Flow Diagram

```
1. Validate Input
   ├─> validatePrice()
   ├─> validateListingCreation()
   └─> validateStockLimit()

2. Check Ownership
   └─> Query user_designs table

3. Validate Reselling (if purchased)
   ├─> Check if design set was purchased
   ├─> Check original seller stock status
   └─> Allow only if original stock is depleted

4. Check for Existing Listing
   └─> Ensure no active listing exists

5. Create Listing
   ├─> Insert into marketplace_listings
   ├─> Associate tags (if provided)
   └─> Invalidate cache

6. Return Result
   └─> Return listing with designs
```

### Code Example

```typescript
import { ListingService } from '../services/listingService';

const listing = await ListingService.createListing(sellerId, {
  designSetId: 'uuid',
  title: 'My Design Set',
  priceCredits: 100,
  description: 'A great design set',
  stockLimit: 50,
  tags: ['premium', 'modern'],
});
```

## Purchasing a Listing

### Flow Diagram

```
1. Validate Listing
   ├─> Check listing exists
   ├─> Check listing is active
   ├─> Check buyer is not seller
   └─> Check stock availability

2. Check Purchase Eligibility
   ├─> Check buyer hasn't already purchased
   └─> Check idempotency (if provided)

3. Validate Credits
   └─> Check buyer has sufficient credits

4. Execute Purchase (Atomic Transaction)
   ├─> Debit buyer credits
   ├─> Credit seller credits
   ├─> Record transactions
   ├─> Create purchase record
   ├─> Decrement stock (if limited)
   └─> Update listing status (if out of stock)

5. Invalidate Caches
   └─> Clear listing and query caches

6. Return Result
   └─> Return purchase with updated wallets
```

### Code Example

```typescript
import { PurchaseService } from '../services/purchaseService';

const purchase = await PurchaseService.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // Optional
);
```

## Claiming Daily Credits

### Flow Diagram

```
1. Ensure Wallet Exists
   └─> Create wallet if needed

2. Check Cooldown
   └─> Verify 24 hours since last claim

3. Check Weekly Cap
   └─> Verify weekly limit not exceeded

4. Grant Credits (Atomic Transaction)
   ├─> Adjust balance
   └─> Record transaction

5. Return Updated Wallet
```

### Code Example

```typescript
import { CreditService } from '../services/creditService';
import { withTransaction } from '../utils/database';

const wallet = await withTransaction(async (client) => {
  return await CreditService.claimDailyCredits(client, userId);
});
```

## Querying Listings

### Flow Diagram

```
1. Check Cache (if enabled)
   └─> Return cached result if found

2. Build Query
   ├─> Apply filters
   ├─> Apply search
   ├─> Apply pagination
   └─> Apply sorting

3. Execute Query
   ├─> Query database
   └─> Map results

4. Cache Results (if enabled)
   └─> Store in cache with TTL

5. Return Paginated Results
   └─> Include pagination metadata
```

### Code Example

```typescript
import { ListingQueryService } from '../services/listingQueryService';

const result = await ListingQueryService.getListings({
  status: 'active',
  search: 'premium',
  tags: ['modern'],
  minPrice: 50,
  maxPrice: 500,
  limit: 20,
  offset: 0,
});
```

## Getting Wallet Summary

### Flow Diagram

```
1. Ensure Wallet Exists
   └─> Create wallet if needed

2. Fetch Data (in Transaction)
   ├─> Get wallet balance
   ├─> Get recent transactions
   ├─> Get recent purchases
   └─> Get seller's listings

3. Aggregate Results
   └─> Combine into WalletSummary

4. Return Summary
```

### Code Example

```typescript
import { WalletService } from '../services/walletService';

const summary = await WalletService.getWalletSummary(userId);
// Returns: { balance, transactions, purchases, myListings }
```

## Reselling Validation

### Flow Diagram

```
1. Check if Design Set was Purchased
   └─> Query design_set_purchases

2. For Each Purchase
   ├─> Check original listing stock
   ├─> If unlimited stock → Block reselling
   └─> If stock available → Block reselling

3. Check Active Listings from Original Sellers
   └─> Block if any active listings exist

4. Final Stock Check (Atomic)
   └─> Re-verify stock status

5. Allow Reselling
   └─> Only if all checks pass
```

### Business Rules

- User can only resell if **ALL** original listings are out of stock
- Unlimited stock listings block reselling permanently
- Stock status is checked atomically to prevent race conditions

---

**See Also**: [Services](./services.md) | [Examples](../examples/)

