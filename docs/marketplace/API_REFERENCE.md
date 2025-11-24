# Card Marketplace - API Reference

> **Complete API documentation for the Card Marketplace**

## Table of Contents

1. [Actions](#actions)
2. [Hooks](#hooks)
3. [Selectors](#selectors)
4. [Store](#store)
5. [Saga Builders](#saga-builders)
6. [Error Handling](#error-handling)

---

## Actions

### `loadListingsAction`

Load marketplace listings with filters.

```typescript
function loadListingsAction(
  options?: MarketplaceActionOptions & { filters?: MarketplaceFilters }
): Promise<MarketplaceActionResult<{
  listings: CardMarketplaceListing[];
  searchMetadata: SearchMetadata | null;
}>>
```

**Parameters**:
- `options.filters` - Optional filters (defaults to store filters)
- `options.updateStore` - Whether to update store (default: `true`)
- `options.throwOnError` - Whether to throw on error (default: `false`)
- `options.retry` - Retry configuration

**Returns**: Action result with listings and search metadata

**Example**:
```typescript
const result = await loadListingsAction({
  filters: {
    search: 'card',
    minPrice: 100,
    maxPrice: 500,
  },
  updateStore: true,
});

if (result.success) {
  console.log(result.data.listings);
}
```

---

### `loadInitialDataAction`

Load initial marketplace data (listings, wallet, design sets, tags).

```typescript
function loadInitialDataAction(
  options?: MarketplaceActionOptions
): Promise<MarketplaceActionResult<{
  wallet: CardMarketplaceWalletSummary;
  listings: CardMarketplaceListing[];
  designSets: DesignSet[];
  popularTags: Tag[];
}>>
```

**Parameters**:
- `options.updateStore` - Whether to update store (default: `true`)
- `options.retry` - Retry configuration

**Returns**: Action result with all initial data

**Example**:
```typescript
const result = await loadInitialDataAction({
  updateStore: true,
});

if (result.success) {
  const { wallet, listings, designSets, popularTags } = result.data;
}
```

---

### `createListingAction`

Create a new marketplace listing with optimistic updates.

```typescript
function createListingAction(
  request: CreateListingRequest,
  options?: MarketplaceActionOptions
): Promise<MarketplaceActionResult<CardMarketplaceListing>>
```

**Parameters**:
- `request.designSetId` - Design set ID (required)
- `request.title` - Listing title (required, 3-255 chars)
- `request.description` - Listing description (optional)
- `request.priceCredits` - Price in credits (required, 1-10000)
- `request.sellerHandle` - Seller handle (optional)
- `request.stockLimit` - Stock limit (optional)
- `request.tags` - Tags array (optional)

**Returns**: Action result with created listing

**Example**:
```typescript
const result = await createListingAction({
  designSetId: 'set_123',
  title: 'My Awesome Listing',
  description: 'A great design set',
  priceCredits: 100,
  tags: ['design', 'card'],
}, {
  updateStore: true,
});

if (result.success) {
  console.log('Created:', result.data);
}
```

**Features**:
- ✅ Optimistic updates (instant UI feedback)
- ✅ Automatic rollback on error
- ✅ Automatic wallet refresh

---

### `purchaseListingAction`

Purchase a marketplace listing with optimistic updates.

```typescript
function purchaseListingAction(
  request: PurchaseListingRequest,
  options?: MarketplaceActionOptions
): Promise<MarketplaceActionResult<any>>
```

**Parameters**:
- `request.listingId` - Listing ID (required)
- `request.idempotencyKey` - Idempotency key (optional)

**Returns**: Action result

**Example**:
```typescript
const result = await purchaseListingAction({
  listingId: 'listing_123',
}, {
  updateStore: true,
});

if (result.success) {
  console.log('Purchase successful!');
}
```

**Features**:
- ✅ Optimistic stock updates
- ✅ Automatic rollback on error
- ✅ Automatic refresh of listings and wallet

---

### `loadWalletAction`

Load marketplace wallet.

```typescript
function loadWalletAction(
  options?: MarketplaceActionOptions
): Promise<MarketplaceActionResult<CardMarketplaceWalletSummary>>
```

**Parameters**:
- `options.updateStore` - Whether to update store (default: `true`)

**Returns**: Action result with wallet data

**Example**:
```typescript
const result = await loadWalletAction({
  updateStore: true,
});

if (result.success) {
  console.log('Balance:', result.data.balance);
}
```

---

### `refreshListingsAction`

Refresh marketplace listings.

```typescript
function refreshListingsAction(
  options?: MarketplaceActionOptions & { filters?: MarketplaceFilters }
): Promise<MarketplaceActionResult<{
  listings: CardMarketplaceListing[];
  searchMetadata: SearchMetadata | null;
}>>
```

**Parameters**: Same as `loadListingsAction`

**Returns**: Action result with refreshed listings

---

### `refreshWalletAction`

Refresh marketplace wallet (alias for `loadWalletAction`).

```typescript
const refreshWalletAction = loadWalletAction;
```

---

### `resetMarketplaceAction`

Reset marketplace state to initial state.

```typescript
function resetMarketplaceAction(): void
```

**Example**:
```typescript
resetMarketplaceAction();
```

---

## Hooks

### `useMarketplace`

Main hook for accessing marketplace state and operations.

```typescript
function useMarketplace(): MarketplaceContextType
```

**Returns**:

```typescript
interface MarketplaceContextType {
  // State
  listings: CardMarketplaceListing[];
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  popularTags: Tag[];
  filters: MarketplaceFilters;
  searchMetadata: SearchMetadata | null;
  
  // Optimized selectors
  getListingById: (listingId: string) => CardMarketplaceListing | undefined;
  getListingsByIds: (listingIds: string[]) => CardMarketplaceListing[];
  getDesignSetById: (setId: string) => DesignSet | undefined;
  
  // Operations
  loadInitialData: () => Promise<void>;
  refreshListings: (filters?: MarketplaceFilters) => Promise<void>;
  refreshWallet: () => Promise<void>;
  createListing: (request: CreateListingRequest) => Promise<CardMarketplaceListing>;
  purchaseListing: (request: PurchaseListingRequest) => Promise<void>;
  
  // Granular operations
  addListing: (listing: CardMarketplaceListing) => void;
  updateListing: (listingId: string, updates: Partial<CardMarketplaceListing>) => void;
  removeListing: (listingId: string) => void;
  
  // Status
  isLoading: boolean;
  isLoadingListings: boolean;
  isCreating: boolean;
  isPurchasing: boolean;
  hasError: boolean;
  errorMessage: string | null;
  
  // Filters
  updateFilters: (filters: Partial<MarketplaceFilters>) => void;
  clearFilters: () => void;
  
  // Computed
  hasListings: boolean;
  listingsCount: number;
  canPurchase: (listing: CardMarketplaceListing) => boolean;
}
```

**Example**:
```typescript
function Component() {
  const {
    listings,
    wallet,
    isLoading,
    getListingById,
    createListing,
    purchaseListing,
  } = useMarketplace();
  
  // Fast O(1) lookup
  const listing = getListingById('listing_123');
  
  return <div>...</div>;
}
```

---

### `useCardMarketplaceData`

Hook for marketplace data with filters.

```typescript
function useCardMarketplaceData(
  filters: MarketplaceFilters
): UseCardMarketplaceDataReturn
```

**Parameters**:
- `filters` - Marketplace filters

**Returns**:

```typescript
interface UseCardMarketplaceDataReturn {
  listings: CardMarketplaceListing[];
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  popularTags: Tag[];
  loading: boolean;
  loadingListings: boolean;
  error: string | null;
  searchMetadata: SearchMetadata | null;
  refreshListings: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
}
```

**Example**:
```typescript
const {
  listings,
  wallet,
  loading,
  refreshListings,
} = useCardMarketplaceData({
  search: 'card',
  selectedTags: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
  sortOrder: 'desc',
});
```

---

### `useCreateCardListing`

Hook for creating listings.

```typescript
function useCreateCardListing(
  designSets: DesignSet[],
  onSuccess?: (listing: CardMarketplaceListing) => void
): UseCreateCardListingReturn
```

**Returns**:

```typescript
interface UseCreateCardListingReturn {
  form: CreateCardListingForm;
  tagInput: string;
  creating: boolean;
  selectedSet: DesignSet | undefined;
  updateForm: (updates: Partial<CreateCardListingForm>) => void;
  setTagInput: (value: string) => void;
  addTag: (tagName: string) => void;
  removeTag: (tagToRemove: string) => void;
  handleSubmit: (e: React.FormEvent, username?: string) => Promise<CardMarketplaceListing | null>;
  resetForm: (defaultTitle?: string) => void;
}
```

---

### `usePurchaseCardListing`

Hook for purchasing listings.

```typescript
function usePurchaseCardListing(
  onSuccess?: () => void
): UsePurchaseCardListingReturn
```

**Returns**:

```typescript
interface UsePurchaseCardListingReturn {
  purchaseTarget: string | null;
  purchaseListing: (listingId: string) => Promise<void>;
}
```

---

## Selectors

### Basic Selectors

#### `selectListings`

Get all listings.

```typescript
function selectListings(state: MarketplaceStoreState): CardMarketplaceListing[]
```

#### `selectListingById`

Get listing by ID (O(1) lookup).

```typescript
function selectListingById(
  state: MarketplaceStoreState,
  listingId: string
): CardMarketplaceListing | undefined
```

#### `selectListingsByIds`

Get multiple listings by IDs (batch lookup).

```typescript
function selectListingsByIds(
  state: MarketplaceStoreState,
  listingIds: string[]
): CardMarketplaceListing[]
```

#### `selectFilteredListings`

Get filtered listings based on current filters.

```typescript
function selectFilteredListings(
  state: MarketplaceStoreState
): CardMarketplaceListing[]
```

#### `selectDesignSetById`

Get design set by ID (O(1) lookup).

```typescript
function selectDesignSetById(
  state: MarketplaceStoreState,
  setId: string
): DesignSet | undefined
```

#### `selectCanPurchase`

Check if listing can be purchased.

```typescript
function selectCanPurchase(
  state: MarketplaceStoreState,
  listing: CardMarketplaceListing,
  userId?: string
): boolean
```

---

## Store

### `marketplaceStore`

Centralized store instance.

```typescript
const marketplaceStore: MarketplaceStoreImpl
```

**Methods**:
- `getState()` - Get current state
- `getActions()` - Get actions
- `subscribe(subscriber)` - Subscribe to changes

**Example**:
```typescript
import { marketplaceStore } from '../services/marketplace';

const state = marketplaceStore.getState();
const actions = marketplaceStore.getActions();
```

### `getMarketplaceStoreState`

Get current store state.

```typescript
function getMarketplaceStoreState(): Readonly<MarketplaceStoreState>
```

### `getMarketplaceStoreActions`

Get store actions.

```typescript
function getMarketplaceStoreActions(): MarketplaceStoreActions
```

### `subscribeToMarketplaceStore`

Subscribe to store changes.

```typescript
function subscribeToMarketplaceStore(
  subscriber: MarketplaceStoreSubscriber
): () => void
```

**Example**:
```typescript
const unsubscribe = subscribeToMarketplaceStore((state) => {
  console.log('State updated:', state.listings);
});

// Later
unsubscribe();
```

---

## Saga Builders

### `MarketplaceSagaBuilder`

Builder for creating sagas.

```typescript
class MarketplaceSagaBuilder {
  static create(
    operation: MarketplaceOperation,
    metadata?: Record<string, unknown>
  ): MarketplaceSagaBuilder
  
  addStep<TInput, TOutput>(step: SagaStep<TInput, TOutput>): this
  build(): MarketplaceSaga
}
```

**Example**:
```typescript
const saga = MarketplaceSagaBuilder.create('create_listing')
  .addStep({ name: 'validate', execute: async () => validate() })
  .addStep({ name: 'create', execute: async () => create() })
  .build();
```

### Step Builders

#### `createValidationStep`

Create a validation step.

```typescript
function createValidationStep(
  name: string,
  validator: (input: any) => Promise<boolean> | boolean,
  errorMessage: string,
  context?: Record<string, unknown>
): SagaStep
```

#### `createFetchStep`

Create a fetch step with retry.

```typescript
function createFetchStep<TResult>(
  name: string,
  fetcher: (input: any, context: any) => Promise<TResult>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep
```

#### `createParallelStep`

Create a parallel execution step.

```typescript
function createParallelStep<TResults>(
  name: string,
  parallelExecutors: Array<{
    name: string;
    execute: (input: any, context: any) => Promise<any>;
  }>,
  retryConfig?: { maxAttempts?: number; backoffMs?: number }
): SagaStep
```

---

## Error Handling

### `MarketplaceErrorFactory`

Factory for creating marketplace errors.

```typescript
class MarketplaceErrorFactory {
  static createListingNotFoundError(listingId?: string): MarketplaceError
  static createPurchaseFailedError(error: Error, listingId: string, context?: Record<string, unknown>): MarketplaceError
  static createInsufficientBalanceError(required: number, available: number, context?: Record<string, unknown>): MarketplaceError
  static fromApiError(apiError: ApiError | Error, context?: Record<string, unknown>): MarketplaceError
  // ... more error creators
}
```

### Error Codes

```typescript
enum MarketplaceErrorCode {
  LISTING_NOT_FOUND = 'LISTING_NOT_FOUND',
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  PURCHASE_OUT_OF_STOCK = 'PURCHASE_OUT_OF_STOCK',
  // ... more error codes
}
```

---

**Last Updated**: 2025-01-15  
**Version**: 2.0 (Modern Implementation)

