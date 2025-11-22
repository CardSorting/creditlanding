# Credits Domain Quick Reference

Quick reference guide for common operations.

## Imports

```typescript
// High-level facade
import { CreditOperations } from '../../domains/credits';

// Fluent builder
import { createOperation } from '../../domains/credits';

// Low-level services
import { CreditService, TransactionService, WalletService } from '../../domains/credits';

// Transaction-aware
import { PurchaseOperations } from '../../domains/credits/services/purchaseOperations';

// Utilities
import { withTransaction, withReadOnlyTransaction } from '../../domains/credits';

// Constants
import { TRANSACTION_TYPE, CREDIT_CLAIM } from '../../domains/credits/constants';

// Errors
import { CreditOperationError, createInsufficientCreditsError } from '../../domains/credits';
```

## Common Operations

### Get Balance
```typescript
const balance = await CreditOperations.getBalance(userId);
```

### Claim Daily Credits
```typescript
const wallet = await CreditOperations.claimDailyCredits(userId);
```

### Process Purchase
```typescript
const result = await CreditOperations.processPurchase({
  buyerId, sellerId, amount, listingId, listingTitle
});
```

### Process Refund
```typescript
const result = await CreditOperations.processRefund({
  fromUserId, toUserId, amount, listingId
});
```

### Process Transfer
```typescript
const result = await CreditOperations.processTransfer({
  fromUserId, toUserId, amount, description
});
```

### Grant Credits
```typescript
const wallet = await CreditOperations.grantCredits(userId, amount, description);
```

## Fluent Builder

```typescript
const result = await createOperation()
  .purchase({ buyerId, sellerId, amount })
  .idempotent()
  .validate()
  .execute();
```

## Transaction Types

```typescript
TRANSACTION_TYPE.PURCHASE_DEBIT
TRANSACTION_TYPE.SALE_CREDIT
TRANSACTION_TYPE.CREDIT_GRANT
TRANSACTION_TYPE.REFUND
```

## Constants

```typescript
CREDIT_CLAIM.DAILY_CLAIM_AMOUNT        // 200
CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS // 24
CREDIT_CLAIM.WEEKLY_CLAIM_CAP         // 1200
CREDIT_CLAIM.DEFAULT_STARTING_BALANCE  // 250
```

## Error Handling

```typescript
try {
  const result = await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    console.log(error.getFormattedMessage());
    console.log(error.context);
  }
}
```

## Service Selection Guide

| Use Case | Service |
|----------|---------|
| Standalone operation | `CreditOperations` |
| Within existing transaction | `PurchaseOperations` |
| Advanced control | `CreditService` |
| Fluent API | `createOperation()` |
| Batch processing | `BatchOperations` |

## See Also

- [API Reference](./api-reference/README.md) - Complete API docs
- [Examples](./examples/README.md) - Code examples
- [Best Practices](./best-practices/README.md) - Best practices

