# Advanced Operations Examples

Advanced credit operation examples with all features.

## Fluent Builder with All Features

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
  .metadata({
    source: 'api',
    version: '1.0',
    userId: 'admin',
  })
  .execute();
```

## Batch Operations

```typescript
import { BatchOperations } from '../../domains/credits';

const result = await BatchOperations.processBatch([
  {
    id: 'grant1',
    type: 'grant',
    options: {
      userId: 'user1',
      amount: 100,
      description: 'Welcome bonus',
    },
  },
  {
    id: 'grant2',
    type: 'grant',
    options: {
      userId: 'user2',
      amount: 200,
      description: 'Referral bonus',
    },
  },
  {
    id: 'purchase1',
    type: 'purchase',
    options: {
      buyerId: 'user1',
      sellerId: 'seller1',
      amount: 50,
      listingId: 'listing1',
      listingTitle: 'Design Set',
    },
  },
]);

console.log(`Successful: ${result.successCount}/${result.total}`);
console.log(`Failed: ${result.failureCount}`);
```

## Operation Hooks

```typescript
import { OperationHooksService } from '../../domains/credits';

// Register hooks at startup
OperationHooksService.register('purchase', {
  pre: [
    async (context) => {
      console.log('Before purchase:', context);
      // Log, validate, notify
    },
  ],
  post: [
    async (context, result) => {
      console.log('After purchase:', result);
      // Send notification
      await sendPurchaseNotification(result.buyerWallet.user_id);
      // Update analytics
      await updateAnalytics('purchase', {
        amount: context.amount,
        listingId: context.listingId,
      });
      // Invalidate cache
      await invalidateUserCache(result.buyerWallet.user_id);
    },
  ],
  error: [
    async (context, error) => {
      console.error('Purchase error:', error);
      // Log to monitoring
      await logToMonitoring('purchase_failed', {
        context,
        error: error.message,
      });
      // Send alert
      await sendAlert('purchase_failed', { context, error });
    },
  ],
});
```

## Operation Policies

```typescript
import { OperationPolicies } from '../../domains/credits';

// Configure policies at startup
OperationPolicies.configure({
  purchase: {
    minAmount: 1,
    maxAmount: 100000,
  },
  transfer: {
    minAmount: 10,
    maxAmount: 1000,
    rateLimit: {
      maxOperations: 5,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
    blockedUsers: ['suspicious-user-123'],
  },
  grant: {
    minAmount: 1,
    maxAmount: 1000000,
    requireApproval: true,
    allowedUsers: ['admin1', 'admin2'],
  },
});

// Policies are automatically enforced
const result = await CreditOperations.processTransfer({
  fromUserId: 'user1',
  toUserId: 'user2',
  amount: 500, // Will fail if exceeds maxAmount
});
```

## Pre-Flight Validation

```typescript
import { OperationValidator } from '../../domains/credits';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

const validation = await withTransaction(async (client) => {
  return await OperationValidator.validatePurchase(client, {
    buyerId: 'user123',
    sellerId: 'seller456',
    amount: 100,
  });
});

if (!validation.valid) {
  return {
    error: 'Validation failed',
    errors: validation.errors,
    warnings: validation.warnings,
  };
}

// Proceed with operation
const result = await CreditOperations.processPurchase({ ... });
```

## Idempotent Operations

```typescript
import { CreditOperations, IdempotencyService } from '../../domains/credits';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

// Generate or use provided idempotency key
const idempotencyKey = req.headers['idempotency-key'] || 
  IdempotencyService.generateKey();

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

// Retry-safe: same key returns same result
```

## Enhanced Error Handling

```typescript
import { 
  CreditOperations, 
  CreditOperationError,
  createInsufficientCreditsError 
} from '../../domains/credits';

try {
  const result = await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    // Rich error with context
    console.error('Operation failed:', error.getFormattedMessage());
    console.error('Context:', error.context);
    
    // Handle specific error types
    if (error.context.balance !== undefined) {
      // Insufficient credits
      return {
        error: 'Insufficient credits',
        balance: error.context.balance,
        required: error.context.required,
        shortfall: error.context.shortfall,
      };
    }
  }
  throw error;
}
```

## See Also

- [Basic Operations](./basic-operations.md) - Basic examples
- [Usage Guides](../usage-guides/README.md) - Usage patterns
- [API Reference](../api-reference/README.md) - Complete API docs

