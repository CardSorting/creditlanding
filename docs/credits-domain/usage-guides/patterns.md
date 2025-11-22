# Common Patterns

Common usage patterns for the Credits Domain.

## Pattern 1: Simple Purchase

**Use Case:** Process a purchase with minimal configuration.

```typescript
import { CreditOperations } from '../../domains/credits';

const result = await CreditOperations.processPurchase({
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});

console.log(`Buyer balance: ${result.buyerWallet.balance}`);
console.log(`Transaction IDs: ${result.buyerTransactionId}, ${result.sellerTransactionId}`);
```

---

## Pattern 2: Purchase with Validation

**Use Case:** Validate before processing to catch errors early.

```typescript
import { CreditOperations, OperationValidator } from '../../domains/credits';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

const options = {
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
};

// Pre-flight validation
const validation = await withTransaction(async (client) => {
  return await OperationValidator.validatePurchase(client, options);
});

if (!validation.valid) {
  throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
}

if (validation.warnings.length > 0) {
  console.warn('Warnings:', validation.warnings);
}

// Process purchase
const result = await CreditOperations.processPurchase(options);
```

---

## Pattern 3: Purchase with Idempotency

**Use Case:** Safe retries for network failures.

```typescript
import { CreditOperations, IdempotencyService } from '../../domains/credits';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

const idempotencyKey = req.headers['idempotency-key'] || IdempotencyService.generateKey();

const result = await withTransaction(async (client) => {
  return await IdempotencyService.executeWithIdempotency(
    idempotencyKey,
    'purchase',
    buyerId,
    () => CreditOperations.processPurchase({
      buyerId: 'user123',
      sellerId: 'seller456',
      amount: 100,
    }),
    client
  );
});
```

---

## Pattern 4: Fluent Builder Pattern

**Use Case:** Chainable API for complex operations.

```typescript
import { createOperation } from '../../domains/credits';

const result = await createOperation()
  .purchase({
    buyerId: 'user123',
    sellerId: 'seller456',
    amount: 100,
    listingId: 'listing789',
    listingTitle: 'Design Set',
  })
  .idempotent('unique-key-123')
  .validate()
  .metadata({ source: 'api', version: '1.0' })
  .execute();
```

---

## Pattern 5: Transaction-Aware Purchase

**Use Case:** Purchase within existing transaction (marketplace flow).

```typescript
import { PurchaseOperations } from '../../domains/credits/services/purchaseOperations';

// Within existing transaction
const result = await PurchaseOperations.processPurchaseCredits(client, {
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});
```

---

## Pattern 6: Batch Operations

**Use Case:** Process multiple operations atomically.

```typescript
import { BatchOperations } from '../../domains/credits';

const result = await BatchOperations.processBatch([
  {
    id: 'op1',
    type: 'grant',
    options: { userId: 'user1', amount: 100 },
  },
  {
    id: 'op2',
    type: 'grant',
    options: { userId: 'user2', amount: 200 },
  },
  {
    id: 'op3',
    type: 'purchase',
    options: {
      buyerId: 'user1',
      sellerId: 'seller1',
      amount: 50,
    },
  },
]);

console.log(`Successful: ${result.successCount}`);
console.log(`Failed: ${result.failureCount}`);
```

---

## Pattern 7: Error Handling

**Use Case:** Handle errors with context.

```typescript
import { CreditOperations, CreditOperationError } from '../../domains/credits';

try {
  const result = await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    console.error('Operation failed:', error.getFormattedMessage());
    console.error('Context:', error.context);
    
    // Handle specific error types
    if (error.context.balance !== undefined) {
      // Insufficient credits
      return { error: 'Insufficient credits', balance: error.context.balance };
    }
  }
  throw error;
}
```

---

## Pattern 8: Query Transactions

**Use Case:** Get transaction history with filters.

```typescript
import { CreditOperations } from '../../domains/credits';
import { TRANSACTION_TYPE } from '../../domains/credits/constants';

const transactions = await CreditOperations.getTransactions(userId, {
  limit: 50,
  offset: 0,
  type: TRANSACTION_TYPE.CREDIT_GRANT,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31'),
});
```

---

## Pattern 9: Wallet Summary

**Use Case:** Get complete wallet information.

```typescript
import { CreditOperations } from '../../domains/credits';

const summary = await CreditOperations.getWalletSummary(userId, {
  transactionLimit: 25,
  includePurchases: true,
});

console.log(`Balance: ${summary.balance}`);
console.log(`Recent transactions: ${summary.transactions.length}`);
console.log(`Purchases: ${summary.purchases?.length || 0}`);
```

---

## Pattern 10: Operation Hooks

**Use Case:** Extend operations with hooks.

```typescript
import { OperationHooksService } from '../../domains/credits';

// Register hooks at startup
OperationHooksService.register('purchase', {
  pre: [
    async (context) => {
      console.log('Before purchase:', context);
    },
  ],
  post: [
    async (context, result) => {
      await sendNotification(result.buyerWallet.user_id);
      await updateAnalytics('purchase', result);
    },
  ],
  error: [
    async (context, error) => {
      await logError('purchase_failed', { context, error });
    },
  ],
});
```

---

## See Also

- [Purchase Flow](./purchase-flow.md) - Complete purchase flow
- [Error Handling](./error-handling.md) - Error handling patterns
- [Examples](../examples/README.md) - More examples

