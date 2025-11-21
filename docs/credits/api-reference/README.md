# API Reference

Complete API documentation for the Credits Domain.

## Table of Contents

- [Endpoints](./endpoints.md) - HTTP API endpoints
- [Services](./services.md) - Service API reference
- [Types](./types.md) - TypeScript type definitions
- [Constants](./constants.md) - Constants and configuration

## Quick Reference

### High-Level Facade

```typescript
import { CreditOperations } from '../../domains/credits';

// Purchase
await CreditOperations.processPurchase(options);

// Refund
await CreditOperations.processRefund(options);

// Transfer
await CreditOperations.processTransfer(options);

// Grant
await CreditOperations.grantCredits(userId, amount, description);

// Claim
await CreditOperations.claimDailyCredits(userId);

// Query
await CreditOperations.getBalance(userId);
await CreditOperations.getWalletSummary(userId, options);
await CreditOperations.getTransactions(userId, filters);
```

### Fluent Builder

```typescript
import { createOperation } from '../../domains/credits';

await createOperation()
  .purchase(options)
  .idempotent()
  .validate()
  .execute();
```

### Low-Level Services

```typescript
import { CreditService, TransactionService, WalletService } from '../../domains/credits';

// Adjust balance
const { wallet, transactionId } = await CreditService.adjustBalanceWithTransaction(
  client, userId, delta, options
);

// Record transaction
const transactionId = await TransactionService.recordTransaction(
  client, userId, amount, type, options
);

// Wallet management
const wallet = await WalletService.ensureWallet(userId, client);
```

## See Also

- [Endpoints](./endpoints.md) - Complete endpoint documentation
- [Services](./services.md) - Service method reference
- [Types](./types.md) - Type definitions
- [Constants](./constants.md) - Available constants

