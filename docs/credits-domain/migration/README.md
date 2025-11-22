# Migration Guide

Guide for migrating from legacy credit services to the centralized Credits Domain.

## Overview

The Credits Domain consolidates all credit operations into a single, centralized system. This guide helps you migrate from legacy services.

## Migration Steps

### Step 1: Update Imports

**Before:**
```typescript
import { CreditService } from '../services/creditService';
import { WalletService } from '../services/walletService';
import { TransactionService } from '../services/transactionService';
```

**After:**
```typescript
import { CreditService, WalletService, TransactionService } from '../../domains/credits';
```

---

### Step 2: Update Service Calls

#### Low-Level Services

**Before:**
```typescript
const wallet = await CreditService.adjustBalanceWithTransaction(
  client, userId, delta, { type: 'credit_grant', ... }
);
```

**After:**
```typescript
// Return type changed to include transaction ID
const { wallet, transactionId } = await CreditService.adjustBalanceWithTransaction(
  client, userId, delta, { type: TRANSACTION_TYPE.CREDIT_GRANT, ... }
);
```

#### High-Level Operations

**Before:**
```typescript
// Manual transaction management
const pool = neonDatabase.getPool();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // ... operation
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

**After:**
```typescript
// Automatic transaction management
const result = await CreditOperations.processPurchase({ ... });
```

---

### Step 3: Use Constants

**Before:**
```typescript
type: 'purchase_debit'
type: 'sale_credit'
type: 'credit_grant'
type: 'refund'
```

**After:**
```typescript
import { TRANSACTION_TYPE } from '../../domains/credits';

type: TRANSACTION_TYPE.PURCHASE_DEBIT
type: TRANSACTION_TYPE.SALE_CREDIT
type: TRANSACTION_TYPE.CREDIT_GRANT
type: TRANSACTION_TYPE.REFUND
```

---

### Step 4: Update Error Handling

**Before:**
```typescript
try {
  await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error.message.includes('Insufficient')) {
    // Handle error
  }
}
```

**After:**
```typescript
import { CreditOperationError } from '../../domains/credits';

try {
  await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    console.log(error.getFormattedMessage());
    console.log('Context:', error.context);
  }
}
```

---

## Migration Checklist

- [ ] Update all imports to use centralized domain
- [ ] Replace manual transaction management with `CreditOperations`
- [ ] Update transaction type strings to constants
- [ ] Update error handling to use enhanced errors
- [ ] Add idempotency keys for external APIs
- [ ] Configure operation policies
- [ ] Register operation hooks
- [ ] Update tests to use new APIs
- [ ] Remove legacy service imports

## Breaking Changes

### Return Type Changes

**CreditService.adjustBalanceWithTransaction:**
- **Before:** Returns `CreditWallet`
- **After:** Returns `{ wallet: CreditWallet, transactionId: string }`

**CreditOperations.processPurchase:**
- **Before:** Returns `{ buyerWallet, sellerWallet, buyerTransaction: void, sellerTransaction: void }`
- **After:** Returns `{ buyerWallet, sellerWallet, buyerTransactionId: string, sellerTransactionId: string }`

### Transaction Service Changes

**TransactionService.recordTransaction:**
- **Before:** Returns `void`
- **After:** Returns `string` (transaction ID)

## Compatibility

Legacy services in `server/src/services/` are deprecated but still available for backward compatibility. They delegate to the centralized domain.

**Recommendation:** Migrate to centralized domain as soon as possible.

## See Also

- [Getting Started](../getting-started/README.md) - Quick start guide
- [API Reference](../api-reference/README.md) - Complete API docs
- [Best Practices](../best-practices/README.md) - Recommended patterns

