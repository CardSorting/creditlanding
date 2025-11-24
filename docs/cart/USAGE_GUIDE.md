# Cart System Usage Guide

## Overview

Practical usage examples and patterns for the Cart System. This guide covers common scenarios and best practices.

## Table of Contents

- [Basic Usage](#basic-usage)
- [Adding Items](#adding-items)
- [Removing Items](#removing-items)
- [Updating Items](#updating-items)
- [Checkout](#checkout)
- [Error Handling](#error-handling)
- [Advanced Patterns](#advanced-patterns)

## Basic Usage

### Using the Cart Hook

```typescript
import { useCart } from '../hooks/useCart';

function CartComponent() {
  const {
    items,
    itemCount,
    totalCredits,
    isLoading,
    addToCart,
    removeFromCart,
  } = useCart();

  if (isLoading) {
    return <div>Loading cart...</div>;
  }

  return (
    <div>
      <h2>Cart ({itemCount} items)</h2>
      <p>Total: {totalCredits} credits</p>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            {item.metadata.title} - {item.quantity}
            <button onClick={() => removeFromCart(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Using Cart Context

```typescript
import { CartProvider, useCartContext } from '../contexts/CartContext';

function App() {
  return (
    <CartProvider autoLoad={true} autoSync={false}>
      <CartComponent />
    </CartProvider>
  );
}

function CartComponent() {
  const { items, addToCart } = useCartContext();
  
  // Use cart context...
}
```

## Adding Items

### Add Card Listing

```typescript
import { useCart } from '../hooks/useCart';

function CardListingCard({ listing }) {
  const { addToCart, isAdding } = useCart();

  const handleAddToCart = async () => {
    const result = await addToCart({
      type: 'card_listing',
      listingId: listing.id,
      quantity: 1,
      metadata: {
        title: listing.title,
        priceCredits: listing.priceCredits,
        imageUrl: listing.imageUrl,
        sellerHandle: listing.sellerHandle,
        designSetId: listing.designSetId,
      },
    });

    if (result.success) {
      console.log('Item added to cart');
    } else {
      console.error('Failed to add item:', result.error);
    }
  };

  return (
    <button onClick={handleAddToCart} disabled={isAdding}>
      {isAdding ? 'Adding...' : 'Add to Cart'}
    </button>
  );
}
```

### Add Avatar Listing

```typescript
const handleAddToCart = async () => {
  await addToCart({
    type: 'avatar_listing',
    listingId: avatarListing.id,
    quantity: 1,
    metadata: {
      title: avatarListing.title,
      priceCredits: avatarListing.priceCredits,
      imageUrl: avatarListing.imageUrl,
      sellerHandle: avatarListing.sellerHandle,
      avatarId: avatarListing.avatarId,
    },
  });
};
```

### Add Drop Listing

```typescript
const handleAddToCart = async () => {
  await addToCart({
    type: 'drop_listing',
    listingId: dropListing.id,
    quantity: 1,
    metadata: {
      title: dropListing.title,
      priceCredits: dropListing.priceCredits,
      imageUrl: dropListing.imageUrl,
      sellerHandle: dropListing.sellerHandle,
      dropStatus: dropListing.status,
      stockAvailable: dropListing.stockAvailable,
    },
  });
};
```

### Add Design Set

```typescript
const handleAddToCart = async () => {
  await addToCart({
    type: 'design_set',
    designSetId: designSet.id,
    quantity: 1,
    variantType: 'alpha', // or 'beta' or 'both'
    metadata: {
      name: designSet.name,
      imageUrl: designSet.imageUrl,
    },
  });
};
```

### Add with Custom Options

```typescript
const handleAddToCart = async () => {
  await addToCart(
    {
      type: 'card_listing',
      listingId: listing.id,
      quantity: 1,
      metadata: { /* ... */ },
    },
    {
      updateStore: true,      // Update store immediately
      syncToBackend: true,    // Sync to backend
      throwOnError: false,    // Don't throw, return error in result
    }
  );
};
```

## Removing Items

### Remove by Item ID

```typescript
import { useCart } from '../hooks/useCart';

function CartItem({ item }) {
  const { removeFromCart, isRemoving } = useCart();

  const handleRemove = async () => {
    const result = await removeFromCart(item.id);
    
    if (result.success) {
      console.log('Item removed');
    } else {
      console.error('Failed to remove:', result.error);
    }
  };

  return (
    <button onClick={handleRemove} disabled={isRemoving}>
      {isRemoving ? 'Removing...' : 'Remove'}
    </button>
  );
}
```

### Remove with Error Handling

```typescript
const handleRemove = async () => {
  try {
    await removeFromCart(item.id, { throwOnError: true });
    // Show success message
  } catch (error) {
    // Handle error
    console.error('Remove failed:', error);
  }
};
```

## Updating Items

### Update Quantity

```typescript
import { useCart } from '../hooks/useCart';

function CartItemQuantity({ item }) {
  const { updateItem, isUpdating } = useCart();

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) {
      return;
    }

    await updateItem({
      itemId: item.id,
      quantity: newQuantity,
    });
  };

  return (
    <input
      type="number"
      value={item.quantity}
      onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
      disabled={isUpdating}
      min="1"
    />
  );
}
```

### Update Metadata

```typescript
const handleUpdateMetadata = async () => {
  await updateItem({
    itemId: item.id,
    metadata: {
      ...item.metadata,
      notes: 'Updated notes',
    },
  });
};
```

## Checkout

### Basic Checkout

```typescript
import { checkoutCartAction } from '../services/cart';
import { useCart } from '../hooks/useCart';

function CheckoutButton() {
  const { items, isCheckingOut } = useCart();
  const walletBalance = 1000; // Get from wallet service
  const userId = 'user-123'; // Get from auth

  const handleCheckout = async () => {
    const result = await checkoutCartAction(
      {
        items: items.filter(item => item.type !== 'design_set'), // Digital items only
      },
      walletBalance,
      userId
    );

    if (result.success) {
      console.log('Checkout successful:', result.data);
      // Navigate to success page
    } else {
      console.error('Checkout failed:', result.error);
      // Show error message
    }
  };

  return (
    <button onClick={handleCheckout} disabled={isCheckingOut || items.length === 0}>
      {isCheckingOut ? 'Processing...' : 'Checkout'}
    </button>
  );
}
```

### Checkout with Design Sets (Shipping Required)

```typescript
const handleCheckout = async () => {
  const result = await checkoutCartAction(
    {
      items: items.filter(item => item.type === 'design_set'),
      shippingInfo: {
        name: 'John Doe',
        email: 'john@example.com',
        addressLine1: '123 Main St',
        addressLine2: 'Apt 4B',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'US',
        phone: '+1234567890',
        notes: 'Please leave at door',
      },
    },
    walletBalance,
    userId
  );
};
```

### Separate Checkout for Digital and Physical Items

```typescript
const handleCheckout = async () => {
  const digitalItems = items.filter(item => item.type !== 'design_set');
  const designSetItems = items.filter(item => item.type === 'design_set');

  // Checkout digital items first
  if (digitalItems.length > 0) {
    const digitalResult = await checkoutCartAction(
      { items: digitalItems },
      walletBalance,
      userId
    );
    
    if (!digitalResult.success) {
      console.error('Digital checkout failed');
      return;
    }
  }

  // Checkout design sets separately (requires shipping)
  if (designSetItems.length > 0) {
    const designSetResult = await checkoutCartAction(
      {
        items: designSetItems,
        shippingInfo: { /* ... */ },
      },
      walletBalance,
      userId
    );
    
    if (!designSetResult.success) {
      console.error('Design set checkout failed');
    }
  }
};
```

## Error Handling

### Basic Error Handling

```typescript
const handleAddToCart = async () => {
  const result = await addToCart(request);

  if (!result.success) {
    if (result.error) {
      switch (result.error.code) {
        case 'ITEM_ALREADY_IN_CART':
          alert('Item already in cart');
          break;
        case 'QUANTITY_INVALID':
          alert('Invalid quantity');
          break;
        default:
          alert('Failed to add item: ' + result.error.message);
      }
    }
  }
};
```

### Error Handling with Try-Catch

```typescript
const handleAddToCart = async () => {
  try {
    await addToCart(request, { throwOnError: true });
    // Success
  } catch (error) {
    if (error instanceof CartError) {
      if (error.isRetryable()) {
        // Retry logic
        await retryAddToCart(request);
      } else {
        // Show error message
        alert(error.message);
      }
    } else {
      // Unknown error
      console.error('Unexpected error:', error);
    }
  }
};
```

### Error Display Component

```typescript
import { useCart } from '../hooks/useCart';
import { CartError } from '../services/cart';

function CartErrorDisplay() {
  const { error, state } = useCart();

  if (!error) {
    return null;
  }

  const getErrorMessage = (error: CartError) => {
    switch (error.code) {
      case 'ITEM_NOT_FOUND':
        return 'Item not found';
      case 'QUANTITY_INVALID':
        return 'Invalid quantity';
      case 'CHECKOUT_INSUFFICIENT_BALANCE':
        return 'Insufficient balance';
      default:
        return error.message;
    }
  };

  return (
    <div className="error-message">
      {getErrorMessage(error)}
      {error.isRetryable() && (
        <button onClick={() => retryOperation()}>Retry</button>
      )}
    </div>
  );
}
```

## Advanced Patterns

### Custom Cart Selector

```typescript
import { getCartStoreState, selectCartItems } from '../services/cart';

function useCartItemsByType(type: CartItemType) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToCartStore((state) => {
      const filteredItems = selectCartItems(state).filter(
        item => item.type === type
      );
      setItems(filteredItems);
    });

    return unsubscribe;
  }, [type]);

  return items;
}
```

### Optimistic Updates

```typescript
const handleAddToCart = async () => {
  // Optimistic update (already handled by service layer)
  const result = await addToCart(request, {
    updateStore: true,      // Update store immediately
    syncToBackend: true,    // Sync in background
  });

  // Show success immediately (store already updated)
  if (result.success) {
    showSuccessMessage('Item added to cart');
  }
};
```

### Batch Operations

```typescript
const handleAddMultipleItems = async (items: AddToCartRequest[]) => {
  const results = await Promise.all(
    items.map(item => addToCart(item, { syncToBackend: false }))
  );

  // Sync all at once
  if (results.every(r => r.success)) {
    await syncCart();
  }
};
```

### Cart Persistence

```typescript
import { loadCartAction } from '../services/cart';

function useCartPersistence() {
  useEffect(() => {
    // Load cart on mount
    loadCartAction({ updateStore: true });
  }, []);

  // Cart is automatically persisted to localStorage
  // via store middleware
}
```

### Sync Status Monitoring

```typescript
import { getCartSyncState, syncPendingChanges } from '../services/cart';
import { useCart } from '../hooks/useCart';

function SyncStatus() {
  const { items, isSyncing } = useCart();
  const [syncState, setSyncState] = useState(getCartSyncState());

  useEffect(() => {
    const interval = setInterval(() => {
      const state = getCartSyncState();
      setSyncState(state);

      // Auto-sync pending changes
      if (state.pendingSync && !isSyncing) {
        syncPendingChanges(items);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [items, isSyncing]);

  return (
    <div>
      {syncState.pendingSync && (
        <div>Syncing changes...</div>
      )}
      {syncState.lastSyncedAt && (
        <div>Last synced: {new Date(syncState.lastSyncedAt).toLocaleString()}</div>
      )}
    </div>
  );
}
```

### Conditional Checkout

```typescript
import { selectCartHasDesignSets, selectCartHasDigitalItems } from '../services/cart';
import { getCartStoreState } from '../services/cart';

function CheckoutButton() {
  const state = getCartStoreState();
  const hasDesignSets = selectCartHasDesignSets(state);
  const hasDigitalItems = selectCartHasDigitalItems(state);

  const handleCheckout = async () => {
    if (hasDesignSets && hasDigitalItems) {
      // Show modal to choose checkout type
      showCheckoutModal();
    } else if (hasDesignSets) {
      // Show shipping form
      showShippingForm();
    } else {
      // Direct checkout
      await checkoutDigitalItems();
    }
  };

  return <button onClick={handleCheckout}>Checkout</button>;
}
```

### Cart Analytics

```typescript
import { subscribeToCartStore } from '../services/cart';

function useCartAnalytics() {
  useEffect(() => {
    const unsubscribe = subscribeToCartStore((state) => {
      // Track cart events
      if (state.lastOperation) {
        analytics.track('cart_operation', {
          operation: state.lastOperation,
          itemCount: state.items.length,
          totalCredits: selectCartTotalCredits(state),
        });
      }
    });

    return unsubscribe;
  }, []);
}
```

## Best Practices

1. **Always handle errors**: Check `result.success` or use try-catch
2. **Use loading states**: Disable buttons during operations
3. **Optimistic updates**: Update UI immediately, sync in background
4. **Separate digital and physical**: Handle design sets separately
5. **Validate before checkout**: Check balance and item availability
6. **Monitor sync status**: Show sync status to users
7. **Use selectors**: Use selectors for computed values
8. **Type safety**: Use TypeScript types for all operations

