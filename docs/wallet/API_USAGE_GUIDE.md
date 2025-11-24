# Wallet Transaction API - Usage Guide

## Quick Start

### Recommended: Use the Facade API

```typescript
import { transact, purchase, sell, refund, grant } from '@/services/wallet';

// Simplest possible API
await purchase('listing123', 100);
await sell('listing123', 100, 'buyer456');
await refund('transaction123', 100);
await grant(100, 'Daily grant');
```

## API Hierarchy

### 1. Facade API (RECOMMENDED) ⭐

**Simplest possible API** - Use this for 99% of cases.

```typescript
import { transact, purchase, sell, refund, grant, transactBatch } from '@/services/wallet';

// Single transaction
await purchase('listing123', 100);

// Batch transactions
await transactBatch([
  { operation: 'purchase', amount: 50, listingId: 'listing1' },
  { operation: 'purchase', amount: 50, listingId: 'listing2' },
]);
```

**Benefits:**
- ✅ Simplest API
- ✅ Automatic orchestration
- ✅ Zero boilerplate
- ✅ All features enabled by default

### 2. Orchestrator API (Full Control)

**Use when you need full control** over the transaction flow.

```typescript
import { transactionOrchestrator } from '@/services/wallet';

await transactionOrchestrator.execute({
  operation: 'purchase',
  amount: 100,
  listingId: 'listing123',
}, {
  validate: true,
  trackAnalytics: true,
  queueIfOffline: true,
  detectPatterns: true,
  onSuccess: (result, context) => {
    console.log('Success!', result);
  },
  onError: (error, context) => {
    console.error('Error:', error);
  },
});
```

**Benefits:**
- ✅ Full control over options
- ✅ Custom handlers
- ✅ Fine-grained configuration

### 3. Action API (Orchestrator-Based)

**Thin wrappers around orchestrator** - Use if you prefer action-style API.

```typescript
import { purchaseAction, saleAction } from '@/services/wallet';

await purchaseAction('listing123', 100);
await saleAction('listing123', 100, 'buyer456');
```

**Benefits:**
- ✅ Consistent with other actions
- ✅ Uses orchestrator internally
- ✅ Same features as orchestrator

## Migration from Old APIs

### From `executeTransactionAction`

**Old:**
```typescript
import { executeTransactionAction } from '@/services/wallet';
await executeTransactionAction({ operation: 'purchase', ... });
```

**New:**
```typescript
import { transact } from '@/services/wallet';
await transact({ operation: 'purchase', ... });
```

### From `purchaseAction`

**Old:**
```typescript
import { purchaseAction } from '@/services/wallet';
await purchaseAction('listing123', 100);
```

**New:**
```typescript
import { purchase } from '@/services/wallet';
await purchase('listing123', 100);
```

### From `WalletOperationEnum`

**Old:**
```typescript
import { WalletOperationEnum } from '@/services/wallet/types';
WalletSagaBuilder.create(WalletOperationEnum.LOAD, ...);
```

**New:**
```typescript
WalletSagaBuilder.create('load', ...);
```

## Best Practices

### 1. Always Use Facade API

```typescript
// ✅ Recommended
import { purchase } from '@/services/wallet';
await purchase('listing123', 100);

// ❌ Not recommended (unless you need fine-grained control)
import { transactionOrchestrator } from '@/services/wallet';
await transactionOrchestrator.execute(...);
```

### 2. Enable All Features

```typescript
// ✅ Recommended - All features enabled by default
await purchase('listing123', 100);

// Or with explicit options
await purchase('listing123', 100, undefined, {
  validate: true,
  trackAnalytics: true,
  queueIfOffline: true,
  detectPatterns: true,
});
```

### 3. Use Error Handlers

```typescript
// ✅ Recommended
await purchase('listing123', 100, undefined, {
  onError: (error, context) => {
    // Log error
    // Send to monitoring
    // Show user-friendly message
  },
  onSuccess: (result, context) => {
    // Track success
    // Update UI
    // Show confirmation
  },
});
```

## Complete Examples

### Simple Purchase

```typescript
import { purchase } from '@/services/wallet';

const result = await purchase('listing123', 100);

if (result.success) {
  console.log('Purchase completed!', result.data);
} else {
  console.error('Purchase failed:', result.error);
}
```

### Purchase with Options

```typescript
import { purchase } from '@/services/wallet';

const result = await purchase('listing123', 100, 'Custom description', {
  validate: true,
  trackAnalytics: true,
  queueIfOffline: true,
  detectPatterns: true,
  optimistic: true,
  onSuccess: (result, context) => {
    console.log('Success!', result);
    // Update UI, show notification, etc.
  },
  onError: (error, context) => {
    console.error('Error:', error);
    // Show error message, log to monitoring, etc.
  },
});
```

### Batch Operations

```typescript
import { transactBatch } from '@/services/wallet';

const results = await transactBatch([
  { operation: 'purchase', amount: 50, listingId: 'listing1' },
  { operation: 'purchase', amount: 50, listingId: 'listing2' },
], {
  validate: true,
  trackAnalytics: true,
});

// Check results
results.forEach((result, index) => {
  if (result.success) {
    console.log(`Transaction ${index} succeeded`);
  } else {
    console.error(`Transaction ${index} failed:`, result.error);
  }
});
```

## Conclusion

**Always use the Facade API** (`transact`, `purchase`, `sell`, etc.) for the simplest, cleanest code. The orchestrator and other APIs are available for advanced use cases, but the facade provides everything you need in 99% of cases.

