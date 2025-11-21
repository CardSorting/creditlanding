# Constants & Types Reference

Quick reference for constants and types in the marketplace domain.

## Constants (`constants.ts`)

### Price Limits

```typescript
export const PRICE = {
  MIN_LISTING_PRICE: 10,
  MAX_LISTING_PRICE: 100000,
} as const;
```

### Credit Claim

```typescript
export const CREDIT_CLAIM = {
  DAILY_CLAIM_AMOUNT: 50,
  DAILY_CLAIM_COOLDOWN_HOURS: 24,
  WEEKLY_CLAIM_CAP: 350, // 7 days * 50 credits
} as const;
```

### Pagination

```typescript
export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  DEFAULT_OFFSET: 0,
  MAX_LIMIT: 500,
  TRANSACTION_LIMIT: 25,
} as const;
```

### Listing Status

```typescript
export const LISTING_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  SOLD_OUT: 'sold_out',
  INACTIVE: 'inactive',
} as const;

export type ListingStatus = typeof LISTING_STATUS[keyof typeof LISTING_STATUS];
```

### Transaction Types

```typescript
export const TRANSACTION_TYPE = {
  CREDIT_GRANT: 'CREDIT_GRANT',
  CREDIT_DEBIT: 'CREDIT_DEBIT',
  PURCHASE_DEBIT: 'PURCHASE_DEBIT',
  SALE_CREDIT: 'SALE_CREDIT',
  REFUND: 'REFUND',
} as const;

export type TransactionType = typeof TRANSACTION_TYPE[keyof typeof TRANSACTION_TYPE];
```

### Error Messages

```typescript
export const ERROR_MESSAGES = {
  LISTING_NOT_FOUND: 'Listing not found',
  LISTING_NOT_ACTIVE: 'Listing is not active',
  OUT_OF_STOCK: 'Listing is out of stock',
  INSUFFICIENT_CREDITS: 'Insufficient credits',
  ALREADY_PURCHASED: 'You have already purchased this listing',
  CANNOT_PURCHASE_OWN_LISTING: 'Cannot purchase your own listing',
  DAILY_CLAIM_COOLDOWN: 'Daily claim cooldown active. Please try again later.',
  WEEKLY_CLAIM_CAP_REACHED: 'Weekly claim cap reached',
  SELLER_ID_REQUIRED: 'Seller ID is required',
  REQUIRED_FIELDS_MISSING: 'Required fields are missing',
  DATABASE_CONNECTION_UNAVAILABLE: 'Database connection not available',
  // ... more messages
} as const;
```

### Stock Limits

```typescript
export const DROP_STOCK = {
  MIN_STOCK_LIMIT: 1,
  MAX_STOCK_LIMIT: 10000,
} as const;
```

### Transaction Isolation

```typescript
export const TRANSACTION = {
  ISOLATION_LEVEL: 'SERIALIZABLE',
} as const;
```

## Types (`types/index.ts`)

### Core Types

```typescript
// Listing types
export interface MarketplaceListing { ... }
export interface MarketplaceListingWithDesigns extends MarketplaceListing { ... }
export interface ListingDesignPreview { ... }

// Wallet types
export interface CreditWallet { ... }
export interface CreditTransaction { ... }
export interface MarketplacePurchase { ... }
export interface WalletSummary { ... }

// Tag types
export interface Tag { ... }
export interface TagWithListings extends Tag { ... }

// Query types
export interface ListingQueryParams { ... }
export interface ListingQueryResult { ... }

// Stock types
export interface StockStatus { ... }

// Drop types
export interface DropInfo { ... }
```

### Status Types

```typescript
export type ListingStatus = 'active' | 'paused' | 'sold_out' | 'inactive';
export type TransactionType = 'CREDIT_GRANT' | 'CREDIT_DEBIT' | 'PURCHASE_DEBIT' | 'SALE_CREDIT' | 'REFUND';
export type DropRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type DropStatus = 'upcoming' | 'live' | 'ended';
```

## Usage

### Importing Constants

```typescript
import { PRICE, ERROR_MESSAGES, LISTING_STATUS } from '../constants';

if (priceCredits < PRICE.MIN_LISTING_PRICE) {
  throw new BadRequestError(ERROR_MESSAGES.INVALID_PRICE);
}
```

### Importing Types

```typescript
import type { MarketplaceListing, ListingStatus } from '../types';

const listing: MarketplaceListing = {
  // ...
  status: LISTING_STATUS.ACTIVE,
};
```

---

**See Also**: [Data Models](./data-models.md) | [Services](./services.md)

