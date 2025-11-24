# Card Marketplace - Best Practices

> **Development guidelines and patterns for the Card Marketplace**

## Table of Contents

1. [General Principles](#general-principles)
2. [State Management](#state-management)
3. [Action Creation](#action-creation)
4. [Saga Patterns](#saga-patterns)
5. [Performance](#performance)
6. [Error Handling](#error-handling)
7. [Testing](#testing)

---

## General Principles

### 1. Single Source of Truth

✅ **Do**: Use the centralized store
```typescript
const { listings, wallet } = useMarketplace();
```

❌ **Don't**: Create local state for marketplace data
```typescript
const [listings, setListings] = useState([]); // ❌
```

### 2. DRY (Don't Repeat Yourself)

✅ **Do**: Use action factories
```typescript
const createListing = createCreateAction({ ... });
```

❌ **Don't**: Repeat action creation logic
```typescript
// ❌ Don't repeat this pattern everywhere
const result = await executeMarketplaceAction(...);
```

### 3. Type Safety

✅ **Do**: Use TypeScript types
```typescript
const listing: CardMarketplaceListing = await createListing(request);
```

❌ **Don't**: Use `any` types
```typescript
const listing: any = await createListing(request); // ❌
```

---

## State Management

### Always Use Actions

✅ **Do**: Use actions to update state
```typescript
actions.addListing(newListing);
actions.updateListing(id, { title: 'New Title' });
```

❌ **Don't**: Mutate state directly
```typescript
state.listings.push(newListing); // ❌
state.listingsById[id] = updated; // ❌
```

### Use Normalized Lookups

✅ **Do**: Use normalized state for lookups
```typescript
const listing = state.listingsById[id]; // O(1)
const listing = getListingById(id); // O(1)
```

❌ **Don't**: Use array search
```typescript
const listing = state.listings.find(l => l.id === id); // O(n) ❌
```

### Use Granular Updates

✅ **Do**: Use granular actions
```typescript
actions.addListing(newListing);
actions.updateListing(id, updates);
actions.removeListing(id);
```

❌ **Don't**: Replace entire arrays
```typescript
actions.setListings([...listings, newListing]); // ❌ Less efficient
```

---

## Action Creation

### Use Action Factories

✅ **Do**: Use factories for consistency
```typescript
const createListing = createCreateAction({
  operation: 'create_listing',
  sagaBuilder: async (request) => createCreateListingSaga(request),
  optimistic: true,
  storeAdder: (listing, actions) => actions.addListing(listing),
});
```

❌ **Don't**: Manually create actions
```typescript
// ❌ Too much boilerplate
const result = await executeMarketplaceAction(
  'create_listing',
  async () => createCreateListingSaga(request),
  {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
    onSuccess: async (listing) => {
      actions.setListings([listing, ...state.listings]);
      // ... more boilerplate
    },
  }
);
```

### Use Optimistic Updates

✅ **Do**: Add optimistic updates for better UX
```typescript
actions.addOptimisticUpdate(key, 'create', optimisticData);
try {
  const result = await createListing(request);
  actions.removeOptimisticUpdate(key);
} catch (error) {
  actions.removeOptimisticUpdate(key); // Automatic rollback
}
```

❌ **Don't**: Wait for server response before updating UI
```typescript
// ❌ User waits for server response
const result = await createListing(request);
if (result.success) {
  // Update UI
}
```

---

## Saga Patterns

### Use Reusable Step Builders

✅ **Do**: Use step builders
```typescript
.addStep(createValidationStep('validate', validator, 'Validation failed'))
.addStep(createFetchStep('fetch', fetcher, { maxAttempts: 3 }))
```

❌ **Don't**: Repeat step creation
```typescript
// ❌ Repetitive
.addStep({
  name: 'validate',
  execute: async () => validate(),
  retry: { maxAttempts: 1, backoffMs: 0 },
})
.addStep({
  name: 'fetch',
  execute: async () => fetch(),
  retry: { maxAttempts: 3, backoffMs: 1000 },
})
```

### Use Parallel Execution

✅ **Do**: Execute independent operations in parallel
```typescript
.addStep(createParallelStep('fetch_all', [
  { name: 'wallet', execute: async () => fetchWallet() },
  { name: 'listings', execute: async () => fetchListings() },
]))
```

❌ **Don't**: Execute sequentially when not needed
```typescript
// ❌ Slower
const wallet = await fetchWallet();
const listings = await fetchListings();
```

### Add Compensation for Critical Operations

✅ **Do**: Add compensation for operations that need rollback
```typescript
.addStep({
  name: 'create',
  execute: async () => createResource(),
  compensate: async (input, output) => {
    await deleteResource(output.id);
  },
})
```

---

## Performance

### Use Normalized State

✅ **Do**: Use normalized lookups
```typescript
const listing = state.listingsById[id]; // O(1)
```

❌ **Don't**: Use array search
```typescript
const listing = state.listings.find(l => l.id === id); // O(n)
```

### Use Batch Operations

✅ **Do**: Use batch lookups
```typescript
const listings = selectListingsByIds(state, [id1, id2, id3]);
```

❌ **Don't**: Lookup one by one
```typescript
// ❌ Multiple lookups
const listing1 = selectListingById(state, id1);
const listing2 = selectListingById(state, id2);
const listing3 = selectListingById(state, id3);
```

### Use Memoization

✅ **Do**: Memoize expensive computations
```typescript
const filteredListings = useMemo(
  () => selectFilteredListings(state),
  [state.listings, state.filters]
);
```

---

## Error Handling

### Use Error Factory

✅ **Do**: Use error factory for consistency
```typescript
throw MarketplaceErrorFactory.createListingNotFoundError('listing_123');
```

❌ **Don't**: Create errors manually
```typescript
throw new Error('Listing not found'); // ❌ Inconsistent
```

### Handle Errors Properly

✅ **Do**: Check result and handle errors
```typescript
const result = await createListing(request);
if (!result.success) {
  console.error(result.error.code, result.error.message);
  // Handle error
}
```

❌ **Don't**: Ignore errors
```typescript
await createListing(request); // ❌ No error handling
```

### Use Retry for Transient Errors

✅ **Do**: Configure retry for network operations
```typescript
{
  retry: { maxAttempts: 3, enabled: true },
}
```

---

## Testing

### Test Pure Functions

✅ **Do**: Test selectors (pure functions)
```typescript
test('selectListingById', () => {
  const state = createMockState();
  const listing = selectListingById(state, 'id_123');
  expect(listing).toBeDefined();
});
```

### Test Saga Steps Independently

✅ **Do**: Test steps separately
```typescript
test('validation step', async () => {
  const step = createValidationStep('validate', validator, 'Error');
  const result = await step.execute(input, context);
  expect(result).toBe(true);
});
```

### Mock Store for Tests

✅ **Do**: Mock store in tests
```typescript
jest.mock('../services/marketplace', () => ({
  marketplaceStore: {
    getState: () => mockState,
    getActions: () => mockActions,
  },
}));
```

---

## Code Organization

### Group Related Code

✅ **Do**: Group related functionality
```typescript
// All listing operations together
actions.addListing(listing);
actions.updateListing(id, updates);
actions.removeListing(id);
```

### Use Consistent Naming

✅ **Do**: Use consistent naming conventions
```typescript
// Actions: verb + noun
createListing, updateListing, deleteListing

// Selectors: select + noun
selectListings, selectListingById

// Hooks: use + noun
useMarketplace, useCardMarketplaceData
```

---

## Common Patterns

### Loading Initial Data

```typescript
useEffect(() => {
  loadInitialData().catch(console.error);
}, []);
```

### Handling Filters

```typescript
useEffect(() => {
  updateFilters(newFilters);
  refreshListings(newFilters);
}, [newFilters]);
```

### Optimistic Updates

```typescript
const optimisticKey = `create_${request.designSetId}_${Date.now()}`;
actions.addOptimisticUpdate(optimisticKey, 'create', optimisticData);

try {
  const result = await createListing(request);
  actions.removeOptimisticUpdate(optimisticKey);
} catch (error) {
  actions.removeOptimisticUpdate(optimisticKey);
  throw error;
}
```

---

## Anti-Patterns to Avoid

### ❌ Mutating State Directly
```typescript
state.listings.push(newListing); // ❌
```

### ❌ Creating Actions Manually
```typescript
// ❌ Too much boilerplate
const result = await executeMarketplaceAction(...);
```

### ❌ Using Array Search for Lookups
```typescript
const listing = listings.find(l => l.id === id); // ❌ O(n)
```

### ❌ Ignoring Errors
```typescript
await createListing(request); // ❌ No error handling
```

### ❌ Not Using Optimistic Updates
```typescript
// ❌ User waits for server
const result = await createListing(request);
if (result.success) {
  // Update UI
}
```

---

**Last Updated**: 2025-01-15  
**Version**: 2.0 (Modern Implementation)

