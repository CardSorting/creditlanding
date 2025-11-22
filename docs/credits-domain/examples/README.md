# Code Examples

Practical code examples and recipes for the Credits Domain.

## Table of Contents

- [Basic Operations](./basic-operations.md) - Basic credit operations
- [Advanced Operations](./advanced-operations.md) - Advanced patterns
- [Integration Examples](./integration.md) - Integration with other domains
- [Error Handling](./error-handling.md) - Error handling examples

## Quick Examples

### Purchase Operation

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

### Fluent Builder

```typescript
import { createOperation } from '../../domains/credits';

const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100 })
  .idempotent()
  .validate()
  .execute();
```

### Batch Processing

```typescript
import { BatchOperations } from '../../domains/credits';

const result = await BatchOperations.processBatch([
  { id: '1', type: 'grant', options: { userId: 'u1', amount: 100 } },
  { id: '2', type: 'grant', options: { userId: 'u2', amount: 200 } },
]);
```

## See Also

- [Usage Guides](../usage-guides/README.md) - Usage patterns
- [API Reference](../api-reference/README.md) - Complete API docs
- [Best Practices](../best-practices/README.md) - Recommended patterns

