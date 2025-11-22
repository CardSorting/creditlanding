# Common Errors

Common error messages and their solutions.

## Insufficient Credits

**Error Message:** `Insufficient credits for operation`

**Cause:** User doesn't have enough credits for the operation.

**Solution:**
```typescript
// Check balance before operation
const balance = await CreditOperations.getBalance(userId);
if (balance < requiredAmount) {
  return { error: 'Insufficient credits', balance, required: requiredAmount };
}
```

**Enhanced Error:**
```typescript
// Enhanced error with context
try {
  await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    console.log('Balance:', error.context.balance);
    console.log('Required:', error.context.required);
    console.log('Shortfall:', error.context.shortfall);
  }
}
```

---

## Validation Failed

**Error Message:** `Validation failed: ...`

**Cause:** Pre-flight validation found issues.

**Solution:**
```typescript
// Validate before operation
const validation = await OperationValidator.validatePurchase(client, options);
if (!validation.valid) {
  console.error('Errors:', validation.errors);
  console.warn('Warnings:', validation.warnings);
  return { error: validation.errors };
}
```

---

## Daily Claim Cooldown

**Error Message:** `You can only claim free credits once every 24 hours`

**Cause:** User tried to claim credits before cooldown expired.

**Solution:**
```typescript
// Check eligibility before claiming
try {
  const wallet = await CreditOperations.claimDailyCredits(userId);
} catch (error) {
  if (error.message.includes('cooldown')) {
    // Show user when they can claim next
    return { error: 'Please wait 24 hours between claims' };
  }
}
```

---

## Weekly Cap Reached

**Error Message:** `Weekly free-credit cap reached. Try again next week.`

**Cause:** User has reached weekly claim cap.

**Solution:**
```typescript
// Inform user about cap
try {
  const wallet = await CreditOperations.claimDailyCredits(userId);
} catch (error) {
  if (error.message.includes('weekly cap')) {
    return { error: 'Weekly limit reached. Try again next week.' };
  }
}
```

---

## Invalid Amount

**Error Message:** `Amount must be positive` or `Credit amount must be an integer`

**Cause:** Invalid amount provided.

**Solution:**
```typescript
// Validate amount before operation
if (amount <= 0 || !Number.isInteger(amount)) {
  throw new BadRequestError('Amount must be a positive integer');
}
```

---

## Policy Violation

**Error Message:** `Amount must be at least X credits` or `Amount cannot exceed X credits`

**Cause:** Operation violates configured policy.

**Solution:**
```typescript
// Check policy before operation
const policyCheck = OperationPolicies.validateAmount('transfer', amount);
if (!policyCheck.valid) {
  throw new BadRequestError(policyCheck.error);
}
```

---

## User Blocked

**Error Message:** `User is blocked from this operation`

**Cause:** User is in blocked users list for operation type.

**Solution:**
```typescript
// Check user permissions
const userCheck = OperationPolicies.isUserAllowed('transfer', userId);
if (!userCheck.allowed) {
  throw new ForbiddenError(userCheck.reason);
}
```

---

## Database Connection Error

**Error Message:** `Database connection not available`

**Cause:** Database connection pool is not available.

**Solution:**
```typescript
// Check database connection
const pool = neonDatabase.getPool();
if (!pool) {
  throw new InternalServerError('Database connection not available');
}
```

---

## Transaction Error

**Error Message:** `Failed to update wallet`

**Cause:** Database update failed.

**Solution:**
```typescript
// Check wallet exists
const wallet = await WalletService.ensureWallet(userId, client);
if (!wallet) {
  throw new InternalServerError('Failed to ensure wallet');
}
```

---

## See Also

- [Troubleshooting Guide](./README.md) - General troubleshooting
- [Performance Issues](./performance.md) - Performance problems
- [API Reference](../api-reference/README.md) - API documentation

