# Card Marketplace - Architecture Guide

> **Architecture patterns, design decisions, and best practices**

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Design Decisions](#design-decisions)
3. [Patterns Used](#patterns-used)
4. [Data Flow](#data-flow)
5. [State Management](#state-management)
6. [Error Handling Strategy](#error-handling-strategy)
7. [Performance Considerations](#performance-considerations)

---

## Architecture Overview

The Card Marketplace follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (React Components, Pages)             │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Context Layer                   │
│  (MarketplaceContext)                   │
│  - React integration                    │
│  - Hook-based API                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Action Layer                    │
│  (actions.ts, actionFactory.ts)         │
│  - Action creators                      │
│  - Optimistic updates                   │
│  - Error handling                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Saga Layer                      │
│  (saga.ts, sagaSteps.ts)                │
│  - Operation orchestration              │
│  - Retry logic                          │
│  - Compensation                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Store Layer                     │
│  (store.ts)                             │
│  - State management                     │
│  - Normalization                        │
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

## Design Decisions

### 1. Centralized State Management

**Decision**: Use a single centralized store instead of scattered component state.

**Rationale**:
- Single source of truth
- Easier to debug and monitor
- Consistent state access
- Better performance with shared state

**Implementation**:
```typescript
// Single store for all marketplace state
const marketplaceStore = new MarketplaceStoreImpl();
```

### 2. Normalized State Structure

**Decision**: Normalize state for efficient lookups.

**Rationale**:
- O(1) lookups instead of O(n)
- Better performance with large datasets
- Efficient updates

**Implementation**:
```typescript
interface MarketplaceStoreState {
  listings: CardMarketplaceListing[]; // For iteration
  listingsById: Record<string, CardMarketplaceListing>; // For lookups
}
```

### 3. Saga Pattern for Complex Operations

**Decision**: Use Saga pattern for orchestration.

**Rationale**:
- Industry-standard pattern
- Handles complex workflows
- Automatic retry and compensation
- Clear error recovery

**Implementation**:
```typescript
const saga = MarketplaceSagaBuilder.create('operation')
  .addStep({ name: 'step1', execute: async () => ... })
  .addStep({ name: 'step2', execute: async () => ... })
  .build();
```

### 4. Action Factories

**Decision**: Use factories to reduce boilerplate.

**Rationale**:
- DRY principle
- Consistent patterns
- Easier maintenance
- ~90% reduction in code

**Implementation**:
```typescript
const createListing = createCreateAction({
  operation: 'create_listing',
  sagaBuilder: async (request) => createCreateListingSaga(request),
});
```

### 5. Optimistic Updates

**Decision**: Support optimistic updates for better UX.

**Rationale**:
- Instant user feedback
- Better perceived performance
- Automatic rollback on error

**Implementation**:
```typescript
actions.addOptimisticUpdate(key, 'create', optimisticData);
// ... operation
actions.removeOptimisticUpdate(key); // On success or error
```

---

## Patterns Used

### 1. Saga Pattern (Orchestration)

**Purpose**: Orchestrate complex operations with multiple steps.

**Benefits**:
- Clear workflow definition
- Automatic retry
- Compensation support
- Error recovery

**Example**:
```typescript
const saga = MarketplaceSagaBuilder.create('create_listing')
  .addStep({ name: 'validate', execute: async () => validate() })
  .addStep({ name: 'create', execute: async () => create() })
  .build();
```

### 2. Factory Pattern

**Purpose**: Create actions with consistent patterns.

**Benefits**:
- Reduced boilerplate
- Consistent error handling
- Automatic store integration

**Example**:
```typescript
const createListing = createCreateAction({ ... });
```

### 3. Observer Pattern (Subscriptions)

**Purpose**: React to state changes.

**Benefits**:
- Decoupled components
- Reactive updates
- Easy to subscribe/unsubscribe

**Example**:
```typescript
const unsubscribe = subscribeToMarketplaceStore((state) => {
  console.log('State updated:', state);
});
```

### 4. Strategy Pattern (Step Builders)

**Purpose**: Reusable step creation strategies.

**Benefits**:
- DRY principle
- Consistent patterns
- Easy to test

**Example**:
```typescript
.addStep(createValidationStep(...))
.addStep(createFetchStep(...))
```

### 5. Command Pattern (Actions)

**Purpose**: Encapsulate operations as commands.

**Benefits**:
- Undo/redo support (via compensation)
- Queue operations
- Log operations

**Example**:
```typescript
actions.addListing(listing);
actions.updateListing(id, updates);
```

---

## Data Flow

### Creating a Listing

```
1. Component calls createListing()
   ↓
2. Context calls createListingAction()
   ↓
3. Action adds optimistic update
   ↓
4. Action executes saga
   ↓
5. Saga validates request
   ↓
6. Saga creates listing via API
   ↓
7. Action updates store with result
   ↓
8. Action removes optimistic update
   ↓
9. Store notifies subscribers
   ↓
10. Components re-render with new state
```

### Loading Listings

```
1. Component calls refreshListings()
   ↓
2. Context calls loadListingsAction()
   ↓
3. Action executes saga
   ↓
4. Saga checks cache
   ↓
5. Saga fetches from API (if not cached)
   ↓
6. Saga caches result
   ↓
7. Action updates store
   ↓
8. Store notifies subscribers
   ↓
9. Components re-render
```

---

## State Management

### State Structure

```typescript
interface MarketplaceStoreState {
  // Core data (arrays for iteration)
  listings: CardMarketplaceListing[];
  designSets: DesignSet[];
  popularTags: Tag[];
  
  // Normalized data (objects for O(1) lookups)
  listingsById: Record<string, CardMarketplaceListing>;
  designSetsById: Record<string, DesignSet>;
  
  // Related data
  wallet: CardMarketplaceWalletSummary | null;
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

### State Updates

All state updates are **immutable**:

```typescript
// ✅ Immutable update
const newState = {
  ...state,
  listings: [...state.listings, newListing],
  listingsById: { ...state.listingsById, [newListing.id]: newListing },
};

// ❌ Mutable update (don't do this)
state.listings.push(newListing);
```

### Normalization

State is normalized for efficient lookups:

```typescript
// When setting listings, also normalize
actions.setListings(listings);
// Internally:
// - Updates listings array
// - Updates listingsById object
```

---

## Error Handling Strategy

### Error Hierarchy

```
MarketplaceError (base)
├── ListingNotFoundError
├── PurchaseFailedError
├── InsufficientBalanceError
├── OutOfStockError
└── ...
```

### Error Flow

```
1. Error occurs in saga step
   ↓
2. Error wrapped in MarketplaceError
   ↓
3. Error propagated to action
   ↓
4. Action updates store with error
   ↓
5. Action calls onError callback (if provided)
   ↓
6. Action returns error in result
   ↓
7. Component handles error
```

### Error Recovery

- **Retry**: Automatic retry for transient errors
- **Compensation**: Automatic rollback for failed operations
- **Optimistic Updates**: Automatic rollback on error

---

## Performance Considerations

### 1. Normalized State

- **O(1) lookups** instead of O(n)
- **Efficient updates** (only update what changed)
- **Better memory usage** (no duplicate data)

### 2. Parallel Execution

- **Initial data load** executes in parallel
- **3-4x faster** than sequential

### 3. Granular Updates

- **Only update what changed** (not entire state)
- **Fewer re-renders** (components only update when needed)

### 4. Optimistic Updates

- **Instant UI feedback** (no waiting for server)
- **Better perceived performance**

### 5. Caching

- **Search results cached** for faster subsequent loads
- **Cache invalidation** on updates

---

## Scalability

### Current Architecture Supports

- ✅ **Large datasets** (normalized state)
- ✅ **High concurrency** (immutable updates)
- ✅ **Complex workflows** (saga pattern)
- ✅ **Error recovery** (retry and compensation)

### Future Enhancements

- **Pagination** for large listing sets
- **Virtual scrolling** for UI performance
- **WebSocket updates** for real-time changes
- **Offline support** with service workers

---

## Testing Strategy

### Unit Tests

- **Selectors**: Pure functions, easy to test
- **Saga steps**: Test independently
- **Error factory**: Test error creation

### Integration Tests

- **Actions**: Test full action flow
- **Sagas**: Test complete saga execution
- **Store**: Test state updates

### E2E Tests

- **User flows**: Create listing, purchase, etc.
- **Error scenarios**: Network failures, validation errors

---

## Security Considerations

### Input Validation

- **Client-side validation** (saga steps)
- **Server-side validation** (API endpoints)
- **Type safety** (TypeScript)

### Error Messages

- **No sensitive data** in error messages
- **Consistent error codes** for logging
- **User-friendly messages** for UI

---

**Last Updated**: 2025-01-15  
**Version**: 2.0 (Modern Implementation)

