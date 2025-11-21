# Data Models

Complete TypeScript interfaces and data structures for the marketplace domain.

## Core Models

### MarketplaceListing

Base listing model stored in the database.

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

Extended listing model with related data.

```typescript
interface MarketplaceListingWithDesigns extends MarketplaceListing {
  designs: ListingDesignPreview[];
  purchased?: boolean;
  tags?: Tag[];
  dropInfo?: DropInfo;
}
```

### ListingDesignPreview

Design preview information.

```typescript
interface ListingDesignPreview {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}
```

### DropInfo

Drop-specific information (for listings with drops).

```typescript
interface DropInfo {
  isDrop: boolean;
  dropStartTime?: Date | null;
  dropEndTime?: Date | null;
  dropStatus?: 'upcoming' | 'live' | 'ended' | null;
  dropTeaser?: string | null;
  stockLimit?: number | null;
  stockAvailable?: number | null;
  timeUntilStart?: number | null;
  timeUntilEnd?: number | null;
  isLive: boolean;
  canPurchase: boolean;
  collectionName?: string | null;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | null;
  traits?: Array<{ trait_type: string; value: string }> | null;
}
```

## Wallet & Credit Models

### CreditWallet

User wallet information.

```typescript
interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
}
```

### CreditTransaction

Credit transaction record.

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

Purchase record.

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

Complete wallet summary with related data.

```typescript
interface WalletSummary {
  balance: number;
  transactions: CreditTransaction[];
  purchases: MarketplacePurchase[];
  myListings: MarketplaceListingWithDesigns[];
}
```

## Tag Models

### Tag

Tag information.

```typescript
interface Tag {
  id: string;
  name: string;
  displayName: string;
  category?: string | null;
  usageCount: number;
  created_at: Date;
}
```

### TagWithListings

Tag with associated listings.

```typescript
interface TagWithListings extends Tag {
  listings: MarketplaceListingWithDesigns[];
}
```

## Query Models

### ListingQueryParams

Parameters for querying listings.

```typescript
interface ListingQueryParams {
  status?: ListingStatus;
  sellerId?: string;
  listingId?: string;
  search?: string;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  includeInactive?: boolean;
  buyerId?: string;
  sortBy?: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  cursor?: string;
  enableCache?: boolean;
  cacheTTL?: number;
  queryTimeout?: number;
}
```

### ListingQueryResult

Paginated query result.

```typescript
interface ListingQueryResult {
  listings: MarketplaceListingWithDesigns[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  performance?: {
    queryTimeMs: number;
    cacheHit: boolean;
  };
}
```

## Stock Models

### StockStatus

Stock status information.

```typescript
interface StockStatus {
  isOutOfStock: boolean;
  stockAvailable: number | null;
  stockLimit: number | null;
}
```

## Listing Status

```typescript
type ListingStatus = 'active' | 'paused' | 'sold_out' | 'inactive';
```

## Transaction Types

```typescript
type TransactionType =
  | 'CREDIT_GRANT'
  | 'CREDIT_DEBIT'
  | 'PURCHASE_DEBIT'
  | 'SALE_CREDIT'
  | 'REFUND';
```

## Type Exports

All types are exported from `types/index.ts`:

```typescript
export type {
  ListingStatus,
  MarketplaceListing,
  MarketplaceListingWithDesigns,
  ListingDesignPreview,
  Tag,
  TagWithListings,
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
  ListingQueryParams,
  ListingQueryResult,
  StockStatus,
  DropInfo,
};
```

---

**See Also**: [Services](./services.md) | [API Reference](./api-reference.md)

