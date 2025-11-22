# Troubleshooting Guide

Common issues and solutions for the Credits Domain.

## Table of Contents

- [Common Errors](./errors.md) - Common error messages and solutions
- [Performance Issues](./performance.md) - Performance troubleshooting
- [Transaction Issues](./transactions.md) - Transaction-related problems

## Quick Troubleshooting

### Insufficient Credits Error

**Error:** `Insufficient credits for operation`

**Solution:**
- Check user balance: `await CreditOperations.getBalance(userId)`
- Verify amount is correct
- Check if user has enough credits

### Transaction Failed

**Error:** `Failed to update wallet`

**Solution:**
- Check database connection
- Verify user exists
- Check transaction isolation level

### Validation Failed

**Error:** `Validation failed: ...`

**Solution:**
- Review validation errors
- Check input parameters
- Verify user permissions

## Common Issues

### Issue: Balance Not Updating

**Symptoms:** Balance doesn't change after operation

**Solutions:**
1. Check transaction was committed
2. Verify operation succeeded
3. Check for errors in transaction logs
4. Ensure wallet exists

### Issue: Duplicate Transactions

**Symptoms:** Same transaction recorded multiple times

**Solutions:**
1. Use idempotency keys
2. Check for retry logic
3. Verify idempotency service is working

### Issue: Slow Operations

**Symptoms:** Operations taking too long

**Solutions:**
1. Use batch operations for multiple operations
2. Check database indexes
3. Review transaction isolation level
4. Consider read-only transactions for queries

## Debugging Tips

### Enable Logging

```typescript
import logger from '../../../shared/utils/logger';

try {
  const result = await CreditOperations.processPurchase({ ... });
  logger.info('Purchase successful', { result });
} catch (error) {
  logger.error('Purchase failed', { error, context });
}
```

### Check Transaction IDs

```typescript
const result = await CreditOperations.processPurchase({ ... });
console.log('Transaction IDs:', {
  buyer: result.buyerTransactionId,
  seller: result.sellerTransactionId,
});
```

### Validate Before Operation

```typescript
const validation = await OperationValidator.validatePurchase(client, options);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
  console.warn('Warnings:', validation.warnings);
}
```

## See Also

- [Common Errors](./errors.md) - Detailed error information
- [Performance Issues](./performance.md) - Performance troubleshooting
- [API Reference](../api-reference/README.md) - API documentation

