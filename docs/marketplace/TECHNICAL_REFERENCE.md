# Card Marketplace - Technical Reference

> **Complete technical documentation for the modern Card Marketplace implementation**

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Components](#core-components)
3. [State Management](#state-management)
4. [Saga Pattern](#saga-pattern)
5. [Action System](#action-system)
6. [Selectors](#selectors)
7. [Error Handling](#error-handling)
8. [Performance Optimizations](#performance-optimizations)
9. [Type System](#type-system)

---

## Architecture Overview

The Card Marketplace follows a modern, layered architecture:

```
┌─────────────────────────────────────────┐
│         React Components                │
│  (Pages, UI Components)                 │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         React Context                   │
│  (MarketplaceContext)                   │
│  - useMarketplace() hook                │
│  - Optimized selectors                  │
│  - Computed values                      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Action Layer                    │
│  (actions.ts, actionFactory.ts)         │
│  - Action factories                     │
│  - Optimistic updates                   │
│  - Error handling                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Saga Layer                      │
│  (saga.ts, sagaSteps.ts)                │
│  - Step builders                        │
│  - Retry logic                          │
│  - Compensation                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Store Layer                     │
│  (store.ts)                             │
│  - Normalized state                     │
│  - Immutable updates                    │
│  - Subscriptions                        │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Service Layer                   │
│  (marketplaceService.ts)                │
│  - API calls                            │
│  - Business logic                       │
└─────────────────────────────────────────┘
```

---

## Core Components

### 1. Centralized Store (`store.ts`)

**Purpose**: Single source of truth for all marketplace state

**Key Features**:
- Normalized state for O(1) lookups
- Immutable state updates
- Subscriber pattern for reactivity
- Optimistic updates support
- Middleware support

**State Structure**:
```typescript
interface MarketplaceStoreState {
  // Core data
  listings: CardMarketplaceListing[];
  listingsById: Record<string, CardMarketplaceListing>; // Normalized
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  designSetsById: Record<string, DesignSet>; // Normalized
  popularTags: Tag[];
  
  // Filters and search
  filters: MarketplaceFilters;
  searchMetadata: SearchMetadata | null;
  
  // Status
  status: MarketplaceStatus;
  error: MarketplaceError | null;
  
  // Loading states
  loadingListings: boolean;
  creating: boolean;
  purchasing: boolean;
  
  // Optimistic updates
  optimisticUpdates: Record<string, OptimisticUpdate>;
}
```

**Usage**:
```typescript
import { marketplaceStore, getMarketplaceStoreActions } from '../services/marketplace';

// Get state
const state = marketplaceStore.getState();
const listing = state.listingsById['listing_123']; // O(1) lookup

// Get actions
const actions = getMarketplaceStoreActions();
actions.addListing(newListing);
actions.updateListing('listing_123', { title: 'New Title' });

// Subscribe to changes
const unsubscribe = subscribeToMarketplaceStore((state) => {
  console.log('State updated:', state.listings);
});
```

### 2. Saga Pattern (`saga.ts`)

**Purpose**: Orchestrate complex operations with retry and compensation

**Key Features**:
- State machine-based execution
- Retry with exponential backoff
- Compensation (rollback) support
- Step validation
- Fluent builder API

**Usage**:
```typescript
import { MarketplaceSagaBuilder } from '../services/marketplace';

const saga = MarketplaceSagaBuilder.create('create_listing')
  .addStep({
    name: 'validate',
    execute: async () => validateRequest(request),
    retry: { maxAttempts: 1, backoffMs: 0 },
  })
  .addStep({
    name: 'create',
    execute: async () => createListing(request),
    retry: { maxAttempts: 3, backoffMs: 1000 },
    compensate: async (input, output) => {
      // Rollback on failure
      await deleteListing(output.id);
    },
  })
  .build();

const result = await saga.execute();
```

### 3. Reusable Step Builders (`sagaSteps.ts`)

**Purpose**: Reduce boilerplate in saga creation

**Available Builders**:
- `createValidationStep` - Validation steps
- `createFetchStep` - API fetch steps
- `createCacheCheckStep` - Cache checking
- `createCombineStep` - Combine results
- `createParallelStep` - Parallel execution
- `createConditionalStep` - Conditional execution

**Usage**:
```typescript
import {
  createValidationStep,
  createFetchStep,
  createParallelStep,
  validateRequired,
  validateStringLength,
} from '../services/marketplace';

const saga = MarketplaceSagaBuilder.create('load_initial_data')
  .addStep(createValidationStep(
    'validate',
    async (input) => {
      validateRequired('userId', input.userId);
      return true;
    },
    'Validation failed'
  ))
  .addStep(createParallelStep(
    'fetch_all',
    [
      { name: 'wallet', execute: async () => fetchWallet() },
      { name: 'listings', execute: async () => fetchListings() },
    ],
    { maxAttempts: 3, backoffMs: 1000 }
  ))
  .build();
```

### 4. Action Factories (`actionFactory.ts`)

**Purpose**: Create actions with minimal boilerplate

**Available Factories**:
- `createMarketplaceActionFactory` - Generic factory
- `createLoadAction` - Load actions
- `createCreateAction` - Create actions
- `createUpdateAction` - Update actions
- `createDeleteAction` - Delete actions

**Usage**:
```typescript
import { createCreateAction } from '../services/marketplace';

const createListing = createCreateAction({
  operation: 'create_listing',
  sagaBuilder: async (request) => createCreateListingSaga(request),
  optimistic: true,
  optimisticKey: (input) => `create_${input.designSetId}`,
  storeAdder: (listing, actions) => {
    actions.addListing(listing);
  },
});

const result = await createListing({
  designSetId: 'set_123',
  title: 'My Listing',
  priceCredits: 100,
});
```

### 5. React Context (`MarketplaceContext.tsx`)

**Purpose**: React integration layer

**Key Features**:
- Single hook (`useMarketplace`) for everything
- Optimized selectors
- Computed values
- Status flags
- Automatic subscriptions

**Usage**:
```typescript
import { useMarketplace } from '../contexts/MarketplaceContext';

function Component() {
  const {
    // State
    listings,
    wallet,
    designSets,
    
    // Optimized selectors
    getListingById,
    getListingsByIds,
    getDesignSetById,
    
    // Operations
    loadInitialData,
    refreshListings,
    createListing,
    purchaseListing,
    
    // Granular operations
    addListing,
    updateListing,
    removeListing,
    
    // Status
    isLoading,
    isCreating,
    isPurchasing,
    hasError,
    errorMessage,
    
    // Filters
    updateFilters,
    clearFilters,
  } = useMarketplace();
  
  // Fast O(1) lookup
  const listing = getListingById('listing_123');
  
  return <div>...</div>;
}
```

---

## State Management

### Normalized State

State is normalized for efficient lookups:

```typescript
// Arrays for iteration
listings: CardMarketplaceListing[]
designSets: DesignSet[]

// Normalized objects for O(1) lookups
listingsById: Record<string, CardMarketplaceListing>
designSetsById: Record<string, DesignSet>
```

**Benefits**:
- O(1) lookups instead of O(n)
- Efficient updates
- Better performance with large datasets

### Immutable Updates

All state updates are immutable:

```typescript
// ❌ Don't mutate directly
state.listings.push(newListing);

// ✅ Use actions
actions.addListing(newListing);

// ✅ Or update immutably
actions.updateListing(id, { title: 'New Title' });
```

### Optimistic Updates

Support for optimistic updates:

```typescript
// Add optimistic update
actions.addOptimisticUpdate('create_123', 'create', optimisticData);

// On success: remove
actions.removeOptimisticUpdate('create_123');

// On error: automatically rolled back
```

---

## Saga Pattern

### Step Execution

Steps execute sequentially with automatic retry:

```typescript
const saga = MarketplaceSagaBuilder.create('operation')
  .addStep({
    name: 'step1',
    execute: async () => operation1(),
    retry: { maxAttempts: 3, backoffMs: 1000 },
  })
  .addStep({
    name: 'step2',
    execute: async (input) => {
      // Can access previous step results
      const step1Result = input.step1;
      return operation2(step1Result);
    },
  })
  .build();
```

### Compensation (Rollback)

Steps can define compensation for rollback:

```typescript
.addStep({
  name: 'create',
  execute: async () => createResource(),
  compensate: async (input, output) => {
    // Rollback on failure
    await deleteResource(output.id);
  },
})
```

### Parallel Execution

Execute multiple operations in parallel:

```typescript
.addStep(createParallelStep(
  'fetch_all',
  [
    { name: 'wallet', execute: async () => fetchWallet() },
    { name: 'listings', execute: async () => fetchListings() },
    { name: 'tags', execute: async () => fetchTags() },
  ],
  { maxAttempts: 3, backoffMs: 1000 }
))
```

---

## Action System

### Action Creation

Actions are created using factories:

```typescript
// Load action
const loadListings = createLoadAction({
  operation: 'load_listings',
  sagaBuilder: async (filters) => createLoadListingsSaga(filters),
  storeUpdater: (data, actions) => {
    actions.setListings(data.listings);
  },
});

// Create action with optimistic updates
const createListing = createCreateAction({
  operation: 'create_listing',
  sagaBuilder: async (request) => createCreateListingSaga(request),
  optimistic: true,
  optimisticKey: (input) => `create_${input.designSetId}`,
  storeAdder: (listing, actions) => {
    actions.addListing(listing);
  },
});
```

### Action Execution

Actions handle:
- Loading states
- Error handling
- Store updates
- Retry logic
- Optimistic updates

```typescript
const result = await createListing({
  designSetId: 'set_123',
  title: 'My Listing',
  priceCredits: 100,
});

if (result.success) {
  console.log('Created:', result.data);
} else {
  console.error('Error:', result.error);
}
```

---

## Selectors

### Basic Selectors

```typescript
import { selectListings, selectListingById } from '../services/marketplace';

const state = marketplaceStore.getState();

// All listings
const listings = selectListings(state);

// O(1) lookup
const listing = selectListingById(state, 'listing_123');
```

### Optimized Selectors

```typescript
// Batch lookup
const listings = selectListingsByIds(state, ['id1', 'id2', 'id3']);

// Design set lookup
const designSet = selectDesignSetById(state, 'set_123');

// Filtered listings
const filtered = selectFilteredListings(state);
```

### Context Selectors

```typescript
const { getListingById, getListingsByIds } = useMarketplace();

// Fast O(1) lookup
const listing = getListingById('listing_123');
```

---

## Error Handling

### Error Factory

All errors go through the error factory:

```typescript
import { MarketplaceErrorFactory } from '../services/marketplace';

// Create specific errors
throw MarketplaceErrorFactory.createListingNotFoundError('listing_123');
throw MarketplaceErrorFactory.createInsufficientBalanceError(100, 50);
throw MarketplaceErrorFactory.createPurchaseFailedError(error, 'listing_123');
```

### Error Types

```typescript
enum MarketplaceErrorCode {
  LISTING_NOT_FOUND = 'LISTING_NOT_FOUND',
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  // ... more error codes
}
```

### Error Handling in Actions

```typescript
const result = await createListing(request);

if (!result.success) {
  // Handle error
  console.error(result.error.code, result.error.message);
}
```

---

## Performance Optimizations

### 1. Normalized State

- O(1) lookups instead of O(n)
- Efficient updates
- Better memory usage

### 2. Parallel Execution

- Initial data loads in parallel
- 3-4x faster than sequential

### 3. Granular Updates

- Only update what changed
- Avoid full state replacement

### 4. Optimistic Updates

- Instant UI feedback
- Better perceived performance

### 5. Batch Operations

- Batch lookups for multiple items
- Efficient multi-item operations

---

## Type System

### Core Types

```typescript
// Listing
interface CardMarketplaceListing {
  id: string;
  design_set_id: string;
  title: string;
  price_credits: number;
  // ... more fields
}

// Request types
interface CreateListingRequest {
  designSetId: string;
  title: string;
  priceCredits: number;
  // ... more fields
}

// State types
interface MarketplaceStoreState {
  listings: CardMarketplaceListing[];
  listingsById: Record<string, CardMarketplaceListing>;
  // ... more fields
}
```

### Action Result Types

```typescript
interface MarketplaceActionResult<T> {
  success: boolean;
  data?: T;
  error?: MarketplaceError;
  metadata?: Record<string, unknown>;
}
```

---

## Best Practices

1. **Always use actions** - Don't mutate state directly
2. **Use optimistic updates** - For better UX
3. **Use normalized lookups** - For better performance
4. **Use saga builders** - For consistency
5. **Use action factories** - To reduce boilerplate
6. **Handle errors properly** - Use error factory
7. **Use selectors** - For computed values

---

**Last Updated**: 2025-01-15  
**Version**: 2.0 (Modern Implementation)

