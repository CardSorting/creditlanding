# Cart System Troubleshooting Guide

## Overview

This guide helps diagnose and resolve common issues with the Cart System. Each issue includes symptoms, causes, and solutions.

## Table of Contents

- [Common Issues](#common-issues)
- [Error Codes](#error-codes)
- [Debugging](#debugging)
- [Performance Issues](#performance-issues)
- [Sync Issues](#sync-issues)

## Common Issues

### Items Not Appearing in Cart

**Symptoms**:
- Item added successfully but doesn't appear in cart
- Cart appears empty after adding items

**Possible Causes**:
1. Store not updated
2. Component not subscribed to store
3. localStorage quota exceeded
4. Backend sync failed silently

**Solutions**:

1. **Check Store Subscription**:
```typescript
// Ensure component subscribes to store
useEffect(() => {
  const unsubscribe = subscribeToCartStore((state) => {
    console.log('Cart updated:', state.items);
  });
  return unsubscribe;
}, []);
```

2. **Check localStorage**:
```typescript
// Check if items are in localStorage
const stored = localStorage.getItem('cart_items');
console.log('Stored items:', stored);
```

3. **Check for Storage Errors**:
```typescript
try {
  await addToCart(request);
} catch (error) {
  if (error.code === 'STORAGE_QUOTA_EXCEEDED') {
    // Handle quota exceeded
    alert('Cart storage limit reached');
  }
}
```

4. **Verify Action Result**:
```typescript
const result = await addToCart(request);
if (!result.success) {
  console.error('Add failed:', result.error);
}
```

### Cart Not Syncing to Backend

**Symptoms**:
- Items added locally but not on backend
- Cart empty after page refresh (if backend is source of truth)

**Possible Causes**:
1. Backend unavailable
2. Sync disabled
3. Authentication issues
4. Network errors

**Solutions**:

1. **Check Backend Availability**:
```typescript
import { getCartSyncState } from '../services/cart';

const syncState = getCartSyncState();
console.log('Backend available:', syncState.backendAvailable);
console.log('Pending sync:', syncState.pendingSync);
```

2. **Enable Backend Sync**:
```typescript
await addToCart(request, {
  syncToBackend: true, // Ensure sync is enabled
});
```

3. **Manual Sync**:
```typescript
import { syncCartAction } from '../services/cart';

const result = await syncCartAction();
if (!result.success) {
  console.error('Sync failed:', result.error);
}
```

4. **Check Network**:
```typescript
// Check if backend is reachable
try {
  await fetch('/api/v1/health');
} catch (error) {
  console.error('Backend unreachable:', error);
}
```

### Checkout Failing

**Symptoms**:
- Checkout button doesn't work
- Error message displayed
- Items not processed

**Possible Causes**:
1. Insufficient balance
2. Invalid items
3. Missing shipping info
4. Network errors

**Solutions**:

1. **Check Balance**:
```typescript
const totalCredits = selectCartTotalCredits(state);
if (walletBalance < totalCredits) {
  console.error('Insufficient balance');
}
```

2. **Validate Items**:
```typescript
const result = await checkoutCartAction(request, walletBalance, userId);
if (!result.success && result.error) {
  switch (result.error.code) {
    case 'CHECKOUT_INSUFFICIENT_BALANCE':
      // Handle insufficient balance
      break;
    case 'CHECKOUT_VALIDATION_FAILED':
      // Handle validation error
      break;
  }
}
```

3. **Check Shipping Info**:
```typescript
const hasDesignSets = selectCartHasDesignSets(state);
if (hasDesignSets && !request.shippingInfo) {
  // Show shipping form
}
```

### Items Disappearing After Refresh

**Symptoms**:
- Cart items lost on page refresh
- Cart empty after navigation

**Possible Causes**:
1. localStorage not persisting
2. Backend not syncing
3. Store not loading on mount

**Solutions**:

1. **Check localStorage Persistence**:
```typescript
// Verify items are saved
const stored = localStorage.getItem('cart_items');
console.log('Stored items:', stored);
```

2. **Load Cart on Mount**:
```typescript
useEffect(() => {
  loadCartAction({ updateStore: true });
}, []);
```

3. **Check Backend Sync**:
```typescript
// Ensure backend sync is working
const syncState = getCartSyncState();
if (syncState.pendingSync) {
  await syncPendingChanges(items);
}
```

### Duplicate Items in Cart

**Symptoms**:
- Same item appears multiple times
- Quantity not updating when adding same item

**Possible Causes**:
1. Item ID generation issue
2. Store not checking for duplicates
3. Backend sync creating duplicates

**Solutions**:

1. **Check Item ID Generation**:
```typescript
// Ensure unique IDs
const item = {
  id: uuidv4(), // Must be unique
  // ...
};
```

2. **Verify Store Logic**:
```typescript
// Store should merge quantities for same item
const existingItem = state.items.find(
  i => i.type === item.type && i.itemId === item.itemId
);
if (existingItem) {
  // Quantity should be updated, not duplicated
}
```

3. **Check Backend Sync**:
```typescript
// Backend should handle duplicates
// Check backend API response
```

## Error Codes

### Item Errors

#### `ITEM_NOT_FOUND`
**Cause**: Item doesn't exist in cart
**Solution**: Check item ID, verify item exists before operations

#### `ITEM_ALREADY_IN_CART`
**Cause**: Item already added to cart
**Solution**: Update quantity instead of adding duplicate

#### `ITEM_INVALID`
**Cause**: Invalid item data
**Solution**: Validate item before adding

### Quantity Errors

#### `QUANTITY_INVALID`
**Cause**: Quantity is less than 1
**Solution**: Ensure quantity >= 1

#### `QUANTITY_EXCEEDED`
**Cause**: Quantity exceeds maximum
**Solution**: Check stock availability, limit quantity

#### `QUANTITY_OUT_OF_STOCK`
**Cause**: Item out of stock
**Solution**: Check stock before adding

### Cart Errors

#### `CART_LOAD_FAILED`
**Cause**: Failed to load cart from backend/localStorage
**Solution**: Check network, verify localStorage access

#### `CART_SAVE_FAILED`
**Cause**: Failed to save cart
**Solution**: Check localStorage quota, verify permissions

#### `CART_SYNC_FAILED`
**Cause**: Failed to sync to backend
**Solution**: Check network, verify backend availability

### Checkout Errors

#### `CHECKOUT_FAILED`
**Cause**: Checkout process failed
**Solution**: Check error details, verify items and balance

#### `CHECKOUT_INSUFFICIENT_BALANCE`
**Cause**: Wallet balance insufficient
**Solution**: Check balance, reduce cart total

#### `CHECKOUT_VALIDATION_FAILED`
**Cause**: Checkout validation failed
**Solution**: Verify cart, balance, shipping info

### Storage Errors

#### `STORAGE_ERROR`
**Cause**: localStorage error
**Solution**: Check browser storage, clear old data

#### `STORAGE_QUOTA_EXCEEDED`
**Cause**: localStorage quota exceeded
**Solution**: Clear old data, reduce cart size

## Debugging

### Enable Debug Logging

```typescript
// Add debug logging to store
const unsubscribe = subscribeToCartStore((state) => {
  console.log('Cart State:', {
    items: state.items.length,
    status: state.status,
    error: state.error,
    lastOperation: state.lastOperation,
  });
});
```

### Check Store State

```typescript
import { getCartStoreState } from '../services/cart';

const state = getCartStoreState();
console.log('Current State:', {
  items: state.items,
  itemsById: state.itemsById,
  status: state.status,
  error: state.error,
});
```

### Monitor Actions

```typescript
// Log all actions
const actions = getCartStoreActions();
const originalAddItem = actions.addItem;
actions.addItem = (item) => {
  console.log('Adding item:', item);
  return originalAddItem(item);
};
```

### Check Sync State

```typescript
import { getCartSyncState } from '../services/cart';

const syncState = getCartSyncState();
console.log('Sync State:', {
  lastSyncedAt: syncState.lastSyncedAt,
  backendAvailable: syncState.backendAvailable,
  pendingSync: syncState.pendingSync,
});
```

### Network Debugging

```typescript
// Check API calls
const originalFetch = window.fetch;
window.fetch = (...args) => {
  console.log('API Call:', args);
  return originalFetch(...args);
};
```

## Performance Issues

### Slow Cart Operations

**Symptoms**:
- Adding items is slow
- UI freezes during operations

**Solutions**:

1. **Use Optimistic Updates**:
```typescript
// Update store immediately, sync in background
await addToCart(request, {
  updateStore: true,
  syncToBackend: true, // Async
});
```

2. **Debounce Sync**:
```typescript
const debouncedSync = debounce(() => syncCart(), 1000);
useEffect(() => {
  debouncedSync();
}, [items]);
```

3. **Batch Operations**:
```typescript
// Add multiple items without syncing each time
const results = await Promise.all(
  items.map(item => addToCart(item, { syncToBackend: false }))
);
await syncCart(); // Sync once
```

### Memory Leaks

**Symptoms**:
- Memory usage increases over time
- Performance degrades

**Solutions**:

1. **Unsubscribe Properly**:
```typescript
useEffect(() => {
  const unsubscribe = subscribeToCartStore(handler);
  return unsubscribe; // Cleanup
}, []);
```

2. **Clear Intervals**:
```typescript
useEffect(() => {
  const interval = setInterval(() => {
    // ...
  }, 1000);
  return () => clearInterval(interval); // Cleanup
}, []);
```

## Sync Issues

### Items Not Syncing

**Checklist**:
1. Backend available?
2. Sync enabled?
3. Network working?
4. Authentication valid?

**Debug Steps**:
```typescript
// 1. Check sync state
const syncState = getCartSyncState();
console.log('Sync State:', syncState);

// 2. Try manual sync
const result = await syncCartAction();
console.log('Sync Result:', result);

// 3. Check backend
try {
  const response = await fetch('/api/v1/cart');
  console.log('Backend Response:', response);
} catch (error) {
  console.error('Backend Error:', error);
}
```

### Sync Conflicts

**Symptoms**:
- Items changed on another device
- Local changes overwritten

**Solutions**:

1. **Check Last Sync Time**:
```typescript
const syncState = getCartSyncState();
const lastSynced = syncState.lastSyncedAt 
  ? new Date(syncState.lastSyncedAt)
  : null;
console.log('Last Synced:', lastSynced);
```

2. **Resolve Conflicts**:
```typescript
// Load from backend to resolve conflicts
const backendItems = await fetchCart();
const localItems = getCartStoreState().items;

// Merge or use backend as source of truth
if (backendItems.length > 0) {
  actions.setItems(backendItems);
}
```

## Getting Help

### Collect Debug Information

```typescript
function collectDebugInfo() {
  const state = getCartStoreState();
  const syncState = getCartSyncState();
  
  return {
    state: {
      items: state.items.length,
      status: state.status,
      error: state.error?.message,
    },
    sync: syncState,
    localStorage: {
      items: localStorage.getItem('cart_items'),
      syncState: localStorage.getItem('cart_sync_state'),
    },
  };
}

// Use when reporting issues
console.log('Debug Info:', collectDebugInfo());
```

### Common Solutions Summary

1. **Items not appearing**: Check subscription, localStorage, action result
2. **Sync not working**: Check backend availability, enable sync, verify network
3. **Checkout failing**: Validate balance, items, shipping info
4. **Items disappearing**: Ensure persistence, load on mount, check sync
5. **Performance issues**: Use optimistic updates, debounce, batch operations

## Prevention

### Best Practices to Avoid Issues

1. **Always handle errors**: Check `result.success`
2. **Subscribe to store**: Use hooks or subscribe manually
3. **Load cart on mount**: Call `loadCartAction` in useEffect
4. **Enable sync**: Set `syncToBackend: true` for production
5. **Validate inputs**: Check data before operations
6. **Monitor sync state**: Check `getCartSyncState()` regularly
7. **Clean up subscriptions**: Return unsubscribe functions
8. **Test error scenarios**: Handle all error codes

### Code Review Checklist

- [ ] Error handling for all operations
- [ ] Loading states displayed
- [ ] Store subscriptions cleaned up
- [ ] Cart loaded on mount
- [ ] Sync enabled where needed
- [ ] Input validation performed
- [ ] Type safety maintained
- [ ] Performance optimizations applied

