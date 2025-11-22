# Advanced Topics

Advanced features and patterns for the Credits Domain.

## Table of Contents

- [Operation Builder](./operation-builder.md) - Fluent API builder
- [Operation Policies](./operation-policies.md) - Policy management
- [Operation Hooks](./operation-hooks.md) - Hook system
- [Batch Operations](./batch-operations.md) - Batch processing
- [Idempotency](./idempotency.md) - Idempotency patterns
- [Custom Validators](./custom-validators.md) - Custom validation

## Advanced Features

### Operation Builder

Fluent API for building complex operations:

```typescript
import { createOperation } from '../../domains/credits';

const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100 })
  .idempotent('unique-key')
  .validate()
  .metadata({ source: 'api' })
  .execute();
```

### Operation Policies

Centralized policy management:

```typescript
import { OperationPolicies } from '../../domains/credits';

OperationPolicies.configure({
  transfer: {
    minAmount: 10,
    maxAmount: 1000,
    rateLimit: { maxOperations: 5, windowMs: 3600000 },
  },
});
```

### Operation Hooks

Extensibility system:

```typescript
import { OperationHooksService } from '../../domains/credits';

OperationHooksService.register('purchase', {
  pre: [async (context) => { /* before */ }],
  post: [async (context, result) => { /* after */ }],
  error: [async (context, error) => { /* on error */ }],
});
```

## See Also

- [API Reference](../api-reference/README.md) - Complete API docs
- [Usage Guides](../usage-guides/README.md) - Usage examples
- [Best Practices](../best-practices/README.md) - Recommended patterns

