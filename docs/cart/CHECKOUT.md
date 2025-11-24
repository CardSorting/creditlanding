# Checkout Process Documentation

## Overview

The checkout process uses a saga pattern orchestrator to reliably process cart items with automatic compensation (rollback) on failure. It handles both digital items (cards, avatars, drops) and physical items (design sets) with separate processing flows.

## Checkout Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Checkout Initiated                       │
│              (checkoutCartAction called)                    │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    VALIDATING                               │
│  - Validate cart not empty                                  │
│  - Validate wallet balance sufficient                       │
│  - Validate shipping info (if design sets)                  │
│  - Validate each item                                       │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
┌───────────────────┐          ┌───────────────────┐
│ PROCESSING_DIGITAL│          │ PROCESSING_DESIGN │
│                   │          │      SETS        │
│ - Cards           │          │                   │
│ - Avatars         │          │ - Create checkout │
│ - Drops           │          │   session         │
│                   │          │ - Create print    │
│                   │          │   order          │
└─────────┬─────────┘          └─────────┬─────────┘
          │                               │
          └───────────────┬───────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    COMPLETING                               │
│  - Update cart store                                         │
│  - Clear cart (if all succeeded)                             │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
┌───────────────────┐          ┌───────────────────┐
│    COMPLETED      │          │      FAILED       │
│                   │          │                   │
│ - Return orders   │          │ - Compensation    │
│ - Success message │          │   (rollback)      │
│                   │          │ - Error message   │
└───────────────────┘          └───────────────────┘
```

## State Machine

### Checkout Status

```typescript
enum CheckoutStatus {
  IDLE = 'idle',
  VALIDATING = 'validating',
  PROCESSING_DIGITAL = 'processing_digital',
  PROCESSING_DESIGN_SETS = 'processing_design_sets',
  COMPLETING = 'completing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}
```

### State Transitions

```
IDLE → VALIDATING → PROCESSING_DIGITAL → PROCESSING_DESIGN_SETS → COMPLETING → COMPLETED
                                                                              ↓
                                                                           FAILED
```

## Checkout Steps

### 1. Validation Step

**Purpose**: Validate checkout request before processing.

**Validations**:
- Cart is not empty
- Wallet balance is sufficient for digital items
- Shipping information provided (if design sets present)
- Each item is valid and available

**Code**:
```typescript
function createValidationStep(context: CheckoutContext): SagaStep {
  return {
    name: 'validate_checkout',
    execute: async () => {
      const { request, walletBalance } = context;
      
      // Validate items
      if (!request.items || request.items.length === 0) {
        throw CartErrorFactory.checkoutValidationFailed('Cart is empty');
      }

      // Calculate total credits
      const totalCredits = request.items.reduce((total, item) => {
        if (item.type === 'design_set') {
          return total; // Design sets don't have price in credits
        }
        const price = item.metadata.priceCredits || 0;
        return total + (price * item.quantity);
      }, 0);

      // Validate balance
      if (walletBalance < totalCredits) {
        throw CartErrorFactory.insufficientBalance(totalCredits, walletBalance);
      }

      // Validate design sets have shipping info
      const hasDesignSets = request.items.some(item => item.type === 'design_set');
      if (hasDesignSets && !request.shippingInfo) {
        throw CartErrorFactory.checkoutValidationFailed(
          'Shipping information required for design sets'
        );
      }

      // Validate each item
      for (const item of request.items) {
        const handler = getHandler(item);
        await handler.validate(item, context);
      }

      context.state.totalCredits = totalCredits;
      return { validated: true, totalCredits };
    },
    retry: { maxAttempts: 1, backoffMs: 0 },
  };
}
```

### 2. Process Digital Items Step

**Purpose**: Process all digital items (cards, avatars, drops).

**Process**:
- For each digital item:
  1. Get appropriate handler
  2. Validate item
  3. Process purchase
  4. Track result

**Code**:
```typescript
function createProcessDigitalItemsStep(context: CheckoutContext): SagaStep {
  return {
    name: 'process_digital_items',
    execute: async () => {
      const digitalItems = context.request.items.filter(
        item => item.type !== 'design_set'
      );

      const processedOrders = [];
      const failedItems = [];

      for (const item of digitalItems) {
        try {
          const handler = getHandler(item);
          const result = await handler.process(item, context);
          
          processedOrders.push({
            orderId: result.orderId,
            itemType: item.type,
            items: [item],
          });
          
          context.state.processedItems.push(item.id);
        } catch (error) {
          failedItems.push({
            itemId: item.id,
            error: error.message,
          });
          // Continue processing other items
        }
      }

      if (failedItems.length > 0 && failedItems.length === digitalItems.length) {
        // All items failed
        throw CartErrorFactory.checkoutFailed('All digital items failed to process');
      }

      return { processedOrders, failedItems };
    },
    retry: { maxAttempts: 2, backoffMs: 1000 },
  };
}
```

### 3. Process Design Sets Step

**Purpose**: Process all design sets (physical items requiring shipping).

**Process**:
- For each design set:
  1. Validate shipping information
  2. Create checkout session
  3. Create print order
  4. Track result

**Code**:
```typescript
function createProcessDesignSetsStep(context: CheckoutContext): SagaStep {
  return {
    name: 'process_design_sets',
    execute: async () => {
      const designSetItems = context.request.items.filter(
        item => item.type === 'design_set'
      );

      if (designSetItems.length === 0) {
        return { processedOrders: [], failedItems: [] };
      }

      if (!context.request.shippingInfo) {
        throw CartErrorFactory.checkoutValidationFailed(
          'Shipping information required for design sets'
        );
      }

      const processedOrders = [];
      const failedItems = [];

      for (const item of designSetItems) {
        try {
          const handler = getHandler(item);
          const result = await handler.process(item, context);
          
          processedOrders.push({
            orderId: result.orderId,
            itemType: item.type,
            items: [item],
          });
          
          context.state.processedItems.push(item.id);
        } catch (error) {
          failedItems.push({
            itemId: item.id,
            error: error.message,
          });
          // Continue processing other items
        }
      }

      if (failedItems.length > 0 && failedItems.length === designSetItems.length) {
        // All items failed
        throw CartErrorFactory.checkoutFailed('All design sets failed to process');
      }

      return { processedOrders, failedItems };
    },
    retry: { maxAttempts: 2, backoffMs: 1000 },
  };
}
```

### 4. Complete Checkout Step

**Purpose**: Finalize checkout and update cart state.

**Process**:
- Update cart store status
- Clear cart (if all items processed successfully)
- Return success

**Code**:
```typescript
function createCompleteCheckoutStep(context: CheckoutContext): SagaStep {
  return {
    name: 'complete_checkout',
    execute: async () => {
      const actions = getCartStoreActions();
      actions.setStatus('idle');
      actions.setError(null);
      
      // Clear cart if all items processed successfully
      if (context.state.failedItems.length === 0) {
        await cartStore.clearCart();
      }
      
      return { completed: true };
    },
    retry: { maxAttempts: 1, backoffMs: 0 },
  };
}
```

## Item Type Handlers

### Handler Interface

```typescript
interface ItemHandler {
  canHandle(item: CartItem): boolean;
  process(item: CartItem, context: CheckoutContext): Promise<{ orderId: string; success: boolean }>;
  validate(item: CartItem, context: CheckoutContext): Promise<boolean>;
}
```

### Card Listing Handler

```typescript
class CardListingHandler implements ItemHandler {
  canHandle(item: CartItem): boolean {
    return item.type === 'card_listing';
  }

  async validate(item: CartItem, context: CheckoutContext): Promise<boolean> {
    if (!item.itemId) {
      throw CartErrorFactory.invalidItem('Missing listing ID', { item });
    }
    return true;
  }

  async process(item: CartItem, context: CheckoutContext): Promise<{ orderId: string; success: boolean }> {
    const result = await purchaseListingAction({
      listingId: item.itemId,
    });
    
    return {
      orderId: result.data?.purchase?.id || `card_${item.itemId}`,
      success: result.success !== false,
    };
  }
}
```

### Design Set Handler

```typescript
class DesignSetHandler implements ItemHandler {
  canHandle(item: CartItem): boolean {
    return item.type === 'design_set';
  }

  async validate(item: CartItem, context: CheckoutContext): Promise<boolean> {
    if (!item.itemId) {
      throw CartErrorFactory.invalidItem('Missing design set ID', { item });
    }
    if (!context.request.shippingInfo) {
      throw CartErrorFactory.checkoutValidationFailed('Shipping information required');
    }
    return true;
  }

  async process(item: CartItem, context: CheckoutContext): Promise<{ orderId: string; success: boolean }> {
    // Create checkout session
    await createCheckoutSession({
      designSetId: item.itemId,
      variantType: item.metadata.variantType || 'alpha',
      quantity: item.quantity,
    });

    // Create print order
    const order = await createPrintOrder({
      designSetId: item.itemId,
      variantType: item.metadata.variantType || 'alpha',
      quantity: item.quantity,
      shippingName: context.request.shippingInfo.name,
      // ... other shipping fields
    });
    
    return {
      orderId: order.id || `design_set_${item.itemId}`,
      success: true,
    };
  }
}
```

## Compensation (Rollback)

When a step fails, the saga automatically compensates (rollbacks) previously executed steps in reverse order.

### Compensation Flow

```
Step 1: Validation (no compensation needed)
Step 2: Process Digital Items (compensation: refund purchases)
Step 3: Process Design Sets (compensation: cancel orders)
Step 4: Complete Checkout (no compensation needed)

If Step 3 fails:
  - Compensate Step 3: Cancel any created orders
  - Compensate Step 2: Refund any purchases
```

### Compensation Example

```typescript
const step: SagaStep = {
  name: 'process_digital_items',
  execute: async (input, context) => {
    // Process purchase
    const purchase = await purchaseListing(input.listingId);
    return { purchaseId: purchase.id };
  },
  compensate: async (input, output, context) => {
    // Rollback: Refund purchase
    await refundPurchase(output.purchaseId);
  },
};
```

## Error Handling

### Error Types

- **Validation Errors**: Cart empty, insufficient balance, missing shipping info
- **Processing Errors**: Item unavailable, purchase failed, order creation failed
- **Network Errors**: Timeout, connection error

### Error Recovery

1. **Retry Logic**: Automatic retry with exponential backoff
2. **Compensation**: Automatic rollback on failure
3. **Partial Success**: Continue processing other items if one fails
4. **Error Reporting**: Detailed error messages with context

## Usage Examples

### Basic Checkout

```typescript
import { checkoutCartAction } from '../services/cart';

const result = await checkoutCartAction(
  {
    items: cartItems,
  },
  walletBalance,
  userId
);

if (result.success) {
  console.log('Checkout successful:', result.data.orders);
} else {
  console.error('Checkout failed:', result.error);
}
```

### Checkout with Shipping

```typescript
const result = await checkoutCartAction(
  {
    items: designSetItems,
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
  walletBalance,
  userId
);
```

### Separate Digital and Physical Checkout

```typescript
// Checkout digital items first
const digitalResult = await checkoutCartAction(
  { items: digitalItems },
  walletBalance,
  userId
);

// Then checkout design sets separately
if (digitalResult.success && designSetItems.length > 0) {
  const designSetResult = await checkoutCartAction(
    {
      items: designSetItems,
      shippingInfo: { /* ... */ },
    },
    walletBalance,
    userId
  );
}
```

## Best Practices

1. **Validate Before Checkout**: Check balance and item availability
2. **Separate Digital and Physical**: Handle design sets separately
3. **Handle Partial Success**: Some items may succeed while others fail
4. **Show Progress**: Display checkout progress to users
5. **Error Recovery**: Provide retry options for failed items
6. **Idempotency**: Use idempotency keys for retries

## Testing

### Unit Tests

```typescript
describe('Checkout Orchestrator', () => {
  it('should validate cart before checkout', async () => {
    const result = await executeCheckout(
      { items: [] },
      1000,
      'user-123'
    );
    expect(result.success).toBe(false);
    expect(result.error.code).toBe('CHECKOUT_VALIDATION_FAILED');
  });

  it('should process digital items', async () => {
    const result = await executeCheckout(
      { items: [cardItem] },
      1000,
      'user-123'
    );
    expect(result.success).toBe(true);
    expect(result.data.orders.length).toBeGreaterThan(0);
  });
});
```

### Integration Tests

```typescript
describe('Checkout Integration', () => {
  it('should handle full checkout flow', async () => {
    // Add items to cart
    await addToCartAction(cardRequest);
    
    // Checkout
    const result = await checkoutCartAction(
      { items: cartItems },
      walletBalance,
      userId
    );
    
    // Verify success
    expect(result.success).toBe(true);
    expect(cartItems.length).toBe(0); // Cart cleared
  });
});
```

