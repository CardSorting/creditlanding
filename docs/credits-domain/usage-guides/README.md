# Usage Guides

Practical guides for using the Credits Domain in common scenarios.

## Table of Contents

- [Common Patterns](./patterns.md) - Common usage patterns
- [Purchase Flow](./purchase-flow.md) - Complete purchase flow example
- [Error Handling](./error-handling.md) - Error handling patterns
- [Validation](./validation.md) - Pre-flight validation guide
- [Batch Operations](./batch-operations.md) - Batch processing guide
- [Idempotency](./idempotency.md) - Idempotency patterns
- [Hooks](./hooks.md) - Using operation hooks
- [Policies](./policies.md) - Configuring operation policies

## Quick Start Examples

### Basic Purchase

```typescript
import { CreditOperations } from '../../domains/credits';

const result = await CreditOperations.processPurchase({
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});
```

### With Fluent Builder

```typescript
import { createOperation } from '../../domains/credits';

const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100 })
  .idempotent()
  .validate()
  .execute();
```

### Claim Daily Credits

```typescript
import { CreditOperations } from '../../domains/credits';

const wallet = await CreditOperations.claimDailyCredits(userId);
```

## See Also

- [API Reference](../api-reference/README.md) - Complete API documentation
- [Examples](../examples/README.md) - Code examples and recipes
- [Best Practices](../best-practices/README.md) - Recommended patterns

