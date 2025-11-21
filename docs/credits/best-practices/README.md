# Best Practices

Recommended patterns and practices for using the Credits Domain.

## Service Layer Selection

### Use High-Level Facade (CreditOperations) When:
- ✅ Standalone operations
- ✅ API endpoints
- ✅ New features
- ✅ Most common use cases

### Use Transaction-Aware Services (PurchaseOperations) When:
- ✅ Already in a transaction context
- ✅ Marketplace purchase flows
- ✅ Complex multi-step operations

### Use Low-Level Services (CreditService) When:
- ✅ Advanced use cases
- ✅ Custom flows
- ✅ Maximum control needed

## Error Handling

### Always Handle Errors

```typescript
try {
  const result = await CreditOperations.processPurchase({ ... });
} catch (error) {
  // Handle specific error types
  if (error instanceof CreditOperationError) {
    // Rich error with context
    logger.error('Purchase failed', error.context);
  }
  throw error;
}
```

### Use Pre-Flight Validation

```typescript
// Validate before processing
const validation = await OperationValidator.validatePurchase(client, options);
if (!validation.valid) {
  return { error: validation.errors };
}
```

## Idempotency

### Always Use Idempotency for External APIs

```typescript
// Generate or use provided idempotency key
const idempotencyKey = req.headers['idempotency-key'] || 
  IdempotencyService.generateKey();

const result = await createOperation()
  .purchase(options)
  .idempotent(idempotencyKey)
  .execute();
```

## Transaction Management

### Don't Nest Transactions

```typescript
// ❌ Bad: Nested transactions
await withTransaction(async (client) => {
  await CreditOperations.processPurchase({ ... }); // Creates new transaction
});

// ✅ Good: Use transaction-aware service
await withTransaction(async (client) => {
  await PurchaseOperations.processPurchaseCredits(client, { ... });
});
```

## Validation

### Validate Early

```typescript
// ✅ Good: Validate before transaction
const validation = await OperationValidator.validatePurchase(client, options);
if (!validation.valid) {
  throw new Error(validation.errors.join(', '));
}

// ❌ Bad: Validate inside transaction (wastes resources)
await withTransaction(async (client) => {
  const validation = await OperationValidator.validatePurchase(client, options);
  // Transaction already started
});
```

## Policies

### Configure Policies at Startup

```typescript
// ✅ Good: Configure once at startup
OperationPolicies.configure({
  transfer: {
    minAmount: 10,
    maxAmount: 1000,
    rateLimit: { maxOperations: 5, windowMs: 3600000 },
  },
});

// ❌ Bad: Configure in every request
app.post('/transfer', async (req, res) => {
  OperationPolicies.configure({ ... }); // Don't do this
});
```

## Hooks

### Register Hooks at Startup

```typescript
// ✅ Good: Register once at startup
OperationHooksService.register('purchase', {
  post: [async (context, result) => { /* notification */ }],
});

// ❌ Bad: Register in every request
app.post('/purchase', async (req, res) => {
  OperationHooksService.register('purchase', { ... }); // Don't do this
});
```

## Batch Operations

### Use Batch Operations for Multiple Operations

```typescript
// ✅ Good: Single transaction for multiple operations
const result = await BatchOperations.processBatch([
  { id: '1', type: 'grant', options: { ... } },
  { id: '2', type: 'grant', options: { ... } },
]);

// ❌ Bad: Multiple transactions
for (const op of operations) {
  await CreditOperations.grantCredits(...); // Each creates transaction
}
```

## Error Messages

### Use Enhanced Errors

```typescript
// ✅ Good: Rich error context
throw createInsufficientCreditsError(userId, balance, required, 'purchase');

// ❌ Bad: Generic error
throw new BadRequestError('Insufficient credits');
```

## Code Organization

### Group Related Operations

```typescript
// ✅ Good: Grouped operations
class PurchaseService {
  async processPurchase(listingId: string, buyerId: string) {
    // Validate listing
    // Process purchase credits
    // Update stock
    // Send notifications
  }
}

// ❌ Bad: Scattered operations
// Operations spread across multiple files
```

## Testing

### Test Each Layer Separately

```typescript
// Test low-level services
describe('CreditService', () => {
  it('should adjust balance', async () => {
    // Test CreditService directly
  });
});

// Test high-level facade
describe('CreditOperations', () => {
  it('should process purchase', async () => {
    // Test CreditOperations
  });
});
```

## Performance

### Use Batch Operations for Bulk

```typescript
// ✅ Good: Batch processing
await BatchOperations.processBatch(operations);

// ❌ Bad: Sequential processing
for (const op of operations) {
  await processOperation(op);
}
```

### Use Read-Only Transactions for Queries

```typescript
// ✅ Good: Read-only transaction
await withReadOnlyTransaction(async (client) => {
  return await TransactionService.getTransactions(userId, 25, client);
});
```

## Security

### Always Validate User Input

```typescript
// ✅ Good: Validate input
const dto = new PurchaseDTO();
const validated = dto.validate(req.body);

// ❌ Bad: Use input directly
const amount = req.body.amount; // No validation
```

### Check Permissions

```typescript
// ✅ Good: Check permissions
if (!userCanPurchase(userId)) {
  throw new ForbiddenError('User cannot purchase');
}

// ❌ Bad: Assume permissions
await CreditOperations.processPurchase({ ... });
```

## See Also

- [Usage Guides](../usage-guides/README.md) - Usage examples
- [Architecture](../architecture/README.md) - System architecture
- [Troubleshooting](../troubleshooting/README.md) - Common issues

