# Cart System API Reference

## Overview

Complete API reference for the Cart System. All APIs are type-safe and follow consistent patterns.

## Table of Contents

- [Hooks](#hooks)
- [Actions](#actions)
- [Store](#store)
- [Selectors](#selectors)
- [Service Layer](#service-layer)
- [Error Handling](#error-handling)
- [Types](#types)

## Hooks

### `useCart()`

Main cart hook providing full cart state and actions.

**Returns**:
```typescript
{
  // State
  items: CartItem[];
  itemCount: number;
  totalQuantity: number;
  totalCredits: number;
  summary: CartSummary;
  hasItems: boolean;
  isEmpty: boolean;
  isLoading: boolean;
  isAdding: boolean;
  isRemoving: boolean;
  isUpdating: boolean;
  isSyncing: boolean;
  isCheckingOut: boolean;
  error: string | null;
  status: CartStatus;
  
  // Actions
  addToCart: (request: AddToCartRequest, options?: CartActionOptions) => Promise<CartActionResult>;
  removeFromCart: (itemId: string, options?: CartActionOptions) => Promise<CartActionResult>;
  updateItem: (request: UpdateCartItemRequest, options?: CartActionOptions) => Promise<CartActionResult>;
  clearCart: (options?: CartActionOptions) => Promise<CartActionResult>;
  syncCart: (options?: CartActionOptions) => Promise<CartActionResult>;
  
  // Direct access
  state: CartStoreState;
  actions: CartStoreActions;
}
```

**Example**:
```typescript
const { items, addToCart, totalCredits, isLoading } = useCart();
```

### `useCartItems()`

Hook to get cart items only.

**Returns**: `CartItem[]`

### `useCartCount()`

Hook to get cart item count.

**Returns**: `number`

### `useCartTotalQuantity()`

Hook to get total quantity of all items.

**Returns**: `number`

### `useCartTotalCredits()`

Hook to get total credits for digital items.

**Returns**: `number`

### `useCartSummary()`

Hook to get cart summary.

**Returns**: `CartSummary`

### `useCartHasItems()`

Hook to check if cart has items.

**Returns**: `boolean`

### `useCartIsEmpty()`

Hook to check if cart is empty.

**Returns**: `boolean`

### `useAddToCart()`

Hook for adding items to cart.

**Returns**:
```typescript
{
  addToCart: (request: AddToCartRequest, options?: CartActionOptions) => Promise<CartActionResult>;
  isAdding: boolean;
  error: string | null;
}
```

### `useRemoveFromCart()`

Hook for removing items from cart.

**Returns**:
```typescript
{
  removeFromCart: (itemId: string, options?: CartActionOptions) => Promise<CartActionResult>;
  isRemoving: boolean;
  error: string | null;
}
```

### `useUpdateCartItem()`

Hook for updating cart items.

**Returns**:
```typescript
{
  updateItem: (request: UpdateCartItemRequest, options?: CartActionOptions) => Promise<CartActionResult>;
  isUpdating: boolean;
  error: string | null;
}
```

### `useClearCart()`

Hook for clearing cart.

**Returns**:
```typescript
{
  clearCart: (options?: CartActionOptions) => Promise<CartActionResult>;
}
```

## Context

### `CartProvider`

React context provider for cart state.

**Props**:
```typescript
interface CartProviderProps {
  children: ReactNode;
  autoLoad?: boolean;  // Auto-load cart on mount (default: true)
  autoSync?: boolean;   // Auto-sync to backend (default: false)
}
```

**Example**:
```typescript
<CartProvider autoLoad={true} autoSync={false}>
  <App />
</CartProvider>
```

### `useCartContext()`

Hook to access cart context (must be within CartProvider).

**Returns**: `CartContextValue` (same as `useCart()`)

## Actions

### `addToCartAction(request, options?)`

Add item to cart.

**Parameters**:
- `request: AddToCartRequest` - Item to add
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<CartItem>>`

**Example**:
```typescript
const result = await addToCartAction({
  type: 'card_listing',
  listingId: '123',
  quantity: 1,
  metadata: {
    title: 'Card Title',
    priceCredits: 100,
  },
}, {
  updateStore: true,
  syncToBackend: true,
});
```

### `removeFromCartAction(itemId, options?)`

Remove item from cart.

**Parameters**:
- `itemId: string` - Cart item ID
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<void>>`

**Example**:
```typescript
const result = await removeFromCartAction('item-123');
```

### `updateCartItemAction(request, options?)`

Update cart item (e.g., quantity).

**Parameters**:
- `request: UpdateCartItemRequest` - Update request
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<CartItem>>`

**Example**:
```typescript
const result = await updateCartItemAction({
  itemId: 'item-123',
  quantity: 2,
});
```

### `clearCartAction(options?)`

Clear all items from cart.

**Parameters**:
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<void>>`

**Example**:
```typescript
const result = await clearCartAction();
```

### `loadCartAction(options?)`

Load cart from localStorage/backend.

**Parameters**:
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<CartItem[]>>`

**Example**:
```typescript
const result = await loadCartAction({ updateStore: true });
```

### `syncCartAction(options?)`

Sync cart to backend.

**Parameters**:
- `options?: CartActionOptions` - Action options

**Returns**: `Promise<CartActionResult<void>>`

**Example**:
```typescript
const result = await syncCartAction({ throwOnError: false });
```

### `checkoutCartAction(request, walletBalance, userId, options?)`

Execute checkout for cart items.

**Parameters**:
- `request: CartCheckoutRequest` - Checkout request
- `walletBalance: number` - User's wallet balance
- `userId: string` - User ID
- `options?: CheckoutActionOptions` - Action options

**Returns**: `Promise<CartActionResult<CartCheckoutResponse>>`

**Example**:
```typescript
const result = await checkoutCartAction(
  {
    items: cartItems,
    shippingInfo: {
      name: 'John Doe',
      email: 'john@example.com',
      addressLine1: '123 Main St',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'US',
    },
  },
  1000, // wallet balance
  'user-123'
);
```

## Store

### `cartStore`

Global cart store instance.

**Methods**:
- `getState(): Readonly<CartStoreState>` - Get current state
- `getActions(): CartStoreActions` - Get actions
- `getStore(): CartStore` - Get full store interface
- `subscribe(subscriber): () => void` - Subscribe to changes
- `useMiddleware(middleware): () => void` - Add middleware

### `getCartStoreState()`

Get current cart store state.

**Returns**: `Readonly<CartStoreState>`

### `getCartStoreActions()`

Get cart store actions.

**Returns**: `CartStoreActions`

### `getCartStore()`

Get full cart store (state + actions).

**Returns**: `CartStore`

### `subscribeToCartStore(subscriber)`

Subscribe to cart store changes.

**Parameters**:
- `subscriber: CartStoreSubscriber` - Callback function

**Returns**: `() => void` - Unsubscribe function

**Example**:
```typescript
const unsubscribe = subscribeToCartStore((state) => {
  console.log('Cart updated:', state.items);
});

// Later...
unsubscribe();
```

## Selectors

### `selectCartItems(state)`

Select all cart items.

**Parameters**: `state: CartStoreState`

**Returns**: `CartItem[]`

### `selectCartItemCount(state)`

Select cart item count.

**Parameters**: `state: CartStoreState`

**Returns**: `number`

### `selectCartTotalQuantity(state)`

Select total quantity of all items.

**Parameters**: `state: CartStoreState`

**Returns**: `number`

### `selectCartItemById(state, itemId)`

Select cart item by ID.

**Parameters**:
- `state: CartStoreState`
- `itemId: string`

**Returns**: `CartItem | undefined`

### `selectCartItemsByType(state, type)`

Select cart items by type.

**Parameters**:
- `state: CartStoreState`
- `type: CartItemType`

**Returns**: `CartItem[]`

### `selectCartTotalCredits(state)`

Select total credits for digital items.

**Parameters**: `state: CartStoreState`

**Returns**: `number`

### `selectCartSummary(state)`

Select cart summary.

**Parameters**: `state: CartStoreState`

**Returns**: `CartSummary`

### `selectCartHasItems(state)`

Select if cart has items.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsEmpty(state)`

Select if cart is empty.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsLoading(state)`

Select if cart is loading.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsAdding(state)`

Select if cart is adding item.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsRemoving(state)`

Select if cart is removing item.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsUpdating(state)`

Select if cart is updating item.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsSyncing(state)`

Select if cart is syncing.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartIsCheckingOut(state)`

Select if cart is checking out.

**Parameters**: `state: CartStoreState`

**Returns**: `boolean`

### `selectCartErrorMessage(state)`

Select error message.

**Parameters**: `state: CartStoreState`

**Returns**: `string | null`

### `selectItemExistsInCart(state, type, itemId)`

Select if item exists in cart.

**Parameters**:
- `state: CartStoreState`
- `type: CartItemType`
- `itemId: string`

**Returns**: `boolean`

### `selectItemInCart(state, type, itemId)`

Select item in cart by type and itemId.

**Parameters**:
- `state: CartStoreState`
- `type: CartItemType`
- `itemId: string`

**Returns**: `CartItem | undefined`

## Service Layer

### `fetchCart(config?, options?)`

Fetch cart from backend/localStorage.

**Parameters**:
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<CartItem[]>`

### `syncCart(items, config?, options?)`

Sync cart to backend.

**Parameters**:
- `items: CartItem[]` - Cart items to sync
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<void>`

### `addCartItem(item, config?, options?)`

Add item to backend cart.

**Parameters**:
- `item: CartItem` - Item to add
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<CartItem>`

### `removeCartItem(itemId, config?, options?)`

Remove item from backend cart.

**Parameters**:
- `itemId: string` - Item ID
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<void>`

### `updateCartItem(itemId, updates, config?, options?)`

Update item in backend cart.

**Parameters**:
- `itemId: string` - Item ID
- `updates: Partial<CartItem>` - Updates to apply
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<CartItem>`

### `clearCart(config?, options?)`

Clear backend cart.

**Parameters**:
- `config?: Partial<ServiceConfig>` - Service configuration
- `options?: ApiRequestOptions` - API request options

**Returns**: `Promise<void>`

### `getCartSyncState()`

Get cart sync state.

**Returns**: `SyncState`

### `syncPendingChanges(items, config?)`

Attempt to sync pending changes.

**Parameters**:
- `items: CartItem[]` - Current cart items
- `config?: Partial<ServiceConfig>` - Service configuration

**Returns**: `Promise<boolean>`

## Error Handling

### `CartError`

Cart-specific error class.

**Properties**:
- `code: CartErrorCode` - Error code
- `message: string` - Error message
- `statusCode?: number` - HTTP status code
- `retryable: boolean` - Whether error is retryable
- `context?: Record<string, unknown>` - Error context

**Methods**:
- `isRetryable(): boolean` - Check if retryable
- `getContext(): Record<string, unknown> | undefined` - Get context

### `CartErrorFactory`

Factory for creating cart errors.

**Methods**:
- `itemNotFound(itemId, context?)` - Item not found error
- `itemAlreadyInCart(itemId, context?)` - Item already in cart
- `invalidItem(reason, context?)` - Invalid item error
- `invalidQuantity(quantity, context?)` - Invalid quantity error
- `cartLoadFailed(reason, context?)` - Cart load failed
- `cartSaveFailed(reason, context?)` - Cart save failed
- `cartSyncFailed(reason, context?)` - Cart sync failed
- `checkoutFailed(reason, context?)` - Checkout failed
- `insufficientBalance(required, available, context?)` - Insufficient balance
- `storageError(reason, context?)` - Storage error
- `networkError(reason, context?)` - Network error
- `timeoutError(operation, context?)` - Timeout error
- `unknownError(error, context?)` - Unknown error

## Types

See [TYPES.md](./TYPES.md) for complete type definitions.

## Action Options

### `CartActionOptions`

```typescript
interface CartActionOptions {
  updateStore?: boolean;      // Update store (default: true)
  throwOnError?: boolean;      // Throw on error (default: false)
  syncToBackend?: boolean;     // Sync to backend (default: false)
}
```

### `CheckoutActionOptions`

```typescript
interface CheckoutActionOptions {
  throwOnError?: boolean;      // Throw on error (default: false)
  updateStore?: boolean;        // Update store (default: true)
}
```

### `ServiceConfig`

```typescript
interface ServiceConfig {
  enableBackendSync: boolean;   // Enable backend sync (default: true)
  retry: {
    maxAttempts: number;        // Max retry attempts (default: 3)
    backoffMs: number;          // Backoff milliseconds (default: 1000)
  };
  timeoutMs: number;            // Timeout milliseconds (default: 10000)
}
```

