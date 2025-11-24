# Cart System Best Practices

## Overview

This document outlines best practices for using and extending the Cart System. Following these guidelines will ensure maintainable, performant, and reliable cart functionality.

## Table of Contents

- [General Practices](#general-practices)
- [State Management](#state-management)
- [Error Handling](#error-handling)
- [Performance](#performance)
- [Testing](#testing)
- [Extensibility](#extensibility)

## General Practices

### 1. Always Use Type-Safe APIs

✅ **Good**:
```typescript
import { useCart, AddToCartRequest } from '../services/cart';

const request: AddToCartRequest = {
  type: 'card_listing',
  listingId: '123',
  quantity: 1,
  metadata: { /* ... */ },
};

await addToCart(request);
```

❌ **Bad**:
```typescript
await addToCart({
  type: 'card_listing',
  // Missing required fields
});
```

### 2. Handle Errors Properly

✅ **Good**:
```typescript
const result = await addToCart(request);

if (!result.success) {
  if (result.error) {
    // Handle specific error
    showError(result.error.message);
  }
}
```

❌ **Bad**:
```typescript
await addToCart(request);
// No error handling
```

### 3. Use Loading States

✅ **Good**:
```typescript
const { addToCart, isAdding } = useCart();

<button onClick={handleAddToCart} disabled={isAdding}>
  {isAdding ? 'Adding...' : 'Add to Cart'}
</button>
```

❌ **Bad**:
```typescript
<button onClick={handleAddToCart}>
  Add to Cart
</button>
// No loading state, user can click multiple times
```

### 4. Validate Before Operations

✅ **Good**:
```typescript
const handleAddToCart = async () => {
  if (quantity < 1 || quantity > maxQuantity) {
    showError('Invalid quantity');
    return;
  }
  
  await addToCart({ ...request, quantity });
};
```

❌ **Bad**:
```typescript
const handleAddToCart = async () => {
  await addToCart({ ...request, quantity: userInput });
  // No validation, may fail later
};
```

## State Management

### 1. Use Selectors for Computed Values

✅ **Good**:
```typescript
import { selectCartTotalCredits, getCartStoreState } from '../services/cart';

const state = getCartStoreState();
const totalCredits = selectCartTotalCredits(state);
```

❌ **Bad**:
```typescript
const totalCredits = items.reduce((sum, item) => {
  // Manual calculation, not using selector
  return sum + item.metadata.priceCredits * item.quantity;
}, 0);
```

### 2. Subscribe to Store Changes

✅ **Good**:
```typescript
useEffect(() => {
  const unsubscribe = subscribeToCartStore((state) => {
    // React to state changes
    updateUI(state);
  });
  
  return unsubscribe;
}, []);
```

❌ **Bad**:
```typescript
// Polling store instead of subscribing
setInterval(() => {
  const state = getCartStoreState();
  updateUI(state);
}, 1000);
```

### 3. Don't Mutate Store State Directly

✅ **Good**:
```typescript
const actions = getCartStoreActions();
actions.addItem(newItem);
```

❌ **Bad**:
```typescript
const state = getCartStoreState();
state.items.push(newItem); // Mutation!
```

### 4. Use Normalized Lookups

✅ **Good**:
```typescript
const item = state.itemsById[itemId]; // O(1) lookup
```

❌ **Bad**:
```typescript
const item = state.items.find(i => i.id === itemId); // O(n) lookup
```

## Error Handling

### 1. Check Result Success

✅ **Good**:
```typescript
const result = await addToCart(request);

if (result.success) {
  // Handle success
} else {
  // Handle error
  if (result.error) {
    handleError(result.error);
  }
}
```

❌ **Bad**:
```typescript
await addToCart(request);
// Assume success, no error handling
```

### 2. Use Specific Error Codes

✅ **Good**:
```typescript
if (result.error) {
  switch (result.error.code) {
    case 'ITEM_ALREADY_IN_CART':
      showMessage('Item already in cart');
      break;
    case 'QUANTITY_INVALID':
      showMessage('Invalid quantity');
      break;
    default:
      showMessage('Failed to add item');
  }
}
```

❌ **Bad**:
```typescript
if (result.error) {
  showMessage('Error'); // Generic message
}
```

### 3. Handle Retryable Errors

✅ **Good**:
```typescript
if (result.error && result.error.isRetryable()) {
  // Show retry button
  <button onClick={() => retryOperation()}>Retry</button>
}
```

❌ **Bad**:
```typescript
// No retry logic for retryable errors
```

### 4. Don't Swallow Errors

✅ **Good**:
```typescript
try {
  await addToCart(request, { throwOnError: true });
} catch (error) {
  console.error('Add to cart failed:', error);
  // Log or report error
}
```

❌ **Bad**:
```typescript
try {
  await addToCart(request);
} catch (error) {
  // Swallowed error, no logging or handling
}
```

## Performance

### 1. Use Memoization for Selectors

✅ **Good**:
```typescript
const totalCredits = useMemo(
  () => selectCartTotalCredits(state),
  [state.items]
);
```

❌ **Bad**:
```typescript
const totalCredits = selectCartTotalCredits(state);
// Recalculated on every render
```

### 2. Batch Operations

✅ **Good**:
```typescript
// Add multiple items without syncing each time
const results = await Promise.all(
  items.map(item => addToCart(item, { syncToBackend: false }))
);

// Sync once at the end
if (results.every(r => r.success)) {
  await syncCart();
}
```

❌ **Bad**:
```typescript
// Sync after each add
for (const item of items) {
  await addToCart(item, { syncToBackend: true });
}
```

### 3. Debounce Sync Operations

✅ **Good**:
```typescript
const debouncedSync = useMemo(
  () => debounce(() => syncCart(), 1000),
  []
);

useEffect(() => {
  debouncedSync();
}, [items]);
```

❌ **Bad**:
```typescript
// Sync on every change
useEffect(() => {
  syncCart();
}, [items]);
```

### 4. Optimize Re-renders

✅ **Good**:
```typescript
// Use specific hooks instead of full useCart
const itemCount = useCartCount();
const totalCredits = useCartTotalCredits();
```

❌ **Bad**:
```typescript
// Causes re-render on any cart change
const { itemCount, totalCredits } = useCart();
```

## Testing

### 1. Test Store Operations

✅ **Good**:
```typescript
describe('Cart Store', () => {
  it('should add item to cart', () => {
    const actions = getCartStoreActions();
    actions.addItem(testItem);
    
    const state = getCartStoreState();
    expect(state.items).toContainEqual(testItem);
  });
});
```

### 2. Test Selectors

✅ **Good**:
```typescript
describe('Cart Selectors', () => {
  it('should calculate total credits', () => {
    const state = createTestState([item1, item2]);
    const total = selectCartTotalCredits(state);
    expect(total).toBe(200);
  });
});
```

### 3. Test Error Scenarios

✅ **Good**:
```typescript
describe('Add to Cart', () => {
  it('should handle invalid item', async () => {
    const result = await addToCartAction(invalidRequest);
    expect(result.success).toBe(false);
    expect(result.error.code).toBe('ITEM_INVALID');
  });
});
```

### 4. Test Checkout Flow

✅ **Good**:
```typescript
describe('Checkout', () => {
  it('should process checkout successfully', async () => {
    const result = await checkoutCartAction(
      { items: [testItem] },
      1000,
      'user-123'
    );
    expect(result.success).toBe(true);
    expect(result.data.orders.length).toBeGreaterThan(0);
  });
});
```

## Extensibility

### 1. Adding New Item Types

✅ **Good**:
```typescript
// 1. Add type to CartItemType
type CartItemType = 
  | 'card_listing'
  | 'avatar_listing'
  | 'drop_listing'
  | 'design_set'
  | 'new_item_type'; // New type

// 2. Create item interface
interface NewItemCartItem extends BaseCartItem {
  type: 'new_item_type';
  metadata: { /* ... */ };
}

// 3. Add to CartItem union
type CartItem = 
  | CardCartItem
  | AvatarCartItem
  | DropCartItem
  | DesignSetCartItem
  | NewItemCartItem; // New item

// 4. Create handler
class NewItemHandler implements ItemHandler {
  canHandle(item: CartItem): boolean {
    return item.type === 'new_item_type';
  }
  // ... implement methods
}
```

### 2. Adding Custom Middleware

✅ **Good**:
```typescript
const analyticsMiddleware: CartStoreMiddleware = async (context) => {
  if (context.action === 'addItem') {
    analytics.track('cart_item_added', {
      itemType: context.nextState.items[context.nextState.items.length - 1].type,
    });
  }
};

cartStore.useMiddleware(analyticsMiddleware);
```

### 3. Custom Selectors

✅ **Good**:
```typescript
export function selectCartItemsBySeller(
  state: CartStoreState,
  sellerHandle: string
): CartItem[] {
  return state.items.filter(item => {
    if (item.type === 'card_listing' || item.type === 'avatar_listing') {
      return item.metadata.sellerHandle === sellerHandle;
    }
    return false;
  });
}
```

### 4. Custom Actions

✅ **Good**:
```typescript
export function createBulkAddToCartAction() {
  return createCartAction<AddToCartRequest[], CartItem[]>({
    operation: 'add_item',
    execute: async (requests) => {
      const items: CartItem[] = [];
      for (const request of requests) {
        const item = await transformRequestToItem(request);
        items.push(item);
      }
      return items;
    },
    updateStore: async (items) => {
      const actions = getCartStoreActions();
      items.forEach(item => actions.addItem(item));
    },
  });
}
```

## Code Organization

### 1. Separate Concerns

✅ **Good**:
```typescript
// Component handles UI
function CartComponent() {
  const { items, addToCart } = useCart();
  return <CartUI items={items} onAdd={addToCart} />;
}

// UI component is pure
function CartUI({ items, onAdd }) {
  return <div>{/* ... */}</div>;
}
```

❌ **Bad**:
```typescript
// Component mixes UI and logic
function CartComponent() {
  const { items } = useCart();
  const total = items.reduce(/* ... */); // Logic in component
  return <div>{/* ... */}</div>;
}
```

### 2. Use Custom Hooks

✅ **Good**:
```typescript
function useCartSummary() {
  const { summary } = useCart();
  return summary;
}

function CartSummary() {
  const summary = useCartSummary();
  return <div>{summary.totalCredits} credits</div>;
}
```

❌ **Bad**:
```typescript
function CartSummary() {
  const { summary } = useCart();
  return <div>{summary.totalCredits} credits</div>;
  // Direct use of useCart in every component
}
```

### 3. Extract Constants

✅ **Good**:
```typescript
const CART_STORAGE_KEY = 'cart_items';
const MAX_CART_ITEMS = 100;
const SYNC_DEBOUNCE_MS = 1000;
```

❌ **Bad**:
```typescript
// Magic strings and numbers throughout code
localStorage.setItem('cart_items', ...);
if (items.length > 100) { /* ... */ }
```

## Security

### 1. Validate All Inputs

✅ **Good**:
```typescript
const handleAddToCart = async (request: AddToCartRequest) => {
  // Validate request
  if (!request.listingId || !request.metadata) {
    throw new Error('Invalid request');
  }
  
  await addToCart(request);
};
```

### 2. Sanitize Data

✅ **Good**:
```typescript
const sanitizedMetadata = {
  title: sanitizeString(metadata.title),
  priceCredits: Math.max(0, metadata.priceCredits),
};
```

### 3. Don't Expose Sensitive Data

✅ **Good**:
```typescript
// Error messages don't expose sensitive info
throw CartErrorFactory.checkoutFailed('Checkout failed');
```

❌ **Bad**:
```typescript
// Error exposes sensitive data
throw new Error(`Checkout failed for user ${userId} with balance ${balance}`);
```

## Documentation

### 1. Document Complex Logic

✅ **Good**:
```typescript
/**
 * Processes checkout with saga pattern.
 * 
 * Flow:
 * 1. Validate cart and balance
 * 2. Process digital items
 * 3. Process design sets (if any)
 * 4. Complete checkout
 * 
 * @param request - Checkout request
 * @param walletBalance - User's wallet balance
 * @param userId - User ID
 * @returns Checkout result
 */
export async function executeCheckout(
  request: CartCheckoutRequest,
  walletBalance: number,
  userId: string
): Promise<CartCheckoutResponse> {
  // ...
}
```

### 2. Use TypeScript Types

✅ **Good**:
```typescript
function addToCart(request: AddToCartRequest): Promise<CartActionResult> {
  // TypeScript provides type safety and documentation
}
```

### 3. Add Examples

✅ **Good**:
```typescript
/**
 * Adds item to cart.
 * 
 * @example
 * ```typescript
 * await addToCart({
 *   type: 'card_listing',
 *   listingId: '123',
 *   quantity: 1,
 *   metadata: { title: 'Card', priceCredits: 100 },
 * });
 * ```
 */
```

## Summary

Following these best practices will ensure:
- **Maintainability**: Code is easy to understand and modify
- **Performance**: Efficient operations and minimal re-renders
- **Reliability**: Proper error handling and recovery
- **Extensibility**: Easy to add new features
- **Security**: Input validation and data sanitization
- **Testability**: Code is easy to test

