# Credits Domain

## Overview

The Credits Domain is the **Single Source of Truth** for all credit operations in the system. It provides centralized credit balance management, transaction recording, and wallet operations following the Domain-Driven Design architecture.

## Architecture

```
credits/
├── constants.ts          # Credit claim constants, transaction types, error messages
├── types/               # TypeScript types for credits, wallets, transactions
├── dto/                 # Data Transfer Objects for API requests
├── validators/          # Input validation utilities
├── services/            # Business logic services
│   ├── creditService.ts      # Credit balance operations
│   ├── transactionService.ts # Transaction recording and history
│   └── walletService.ts      # Wallet management
├── controllers/         # HTTP request handlers
│   └── creditController.ts
├── routes/              # Route definitions
│   └── index.ts
└── utils/               # Helper utilities
    └── serviceHelpers.ts
```

## Services

### CreditService (Low-Level)

**Single Source of Truth for all credit balance operations**

- `adjustBalance(client, userId, delta)` - Adjust credit balance atomically
- `adjustBalanceWithTransaction(client, userId, delta, options)` - Adjust balance and record transaction
- `claimDailyCredits(client, userId)` - Process daily credit claim with validation
- `validateDailyClaimEligibility(client, userId)` - Validate claim eligibility
- `getBalance(userId)` - Get current balance

**Key Principles:**
- All balance modifications MUST go through `CreditService`
- All operations are atomic and transaction-safe
- Balance cannot go negative (enforced)
- Requires explicit transaction client (for use within existing transactions)

### CreditOperations (High-Level Facade)

**Convenient facade for common credit operations with automatic transaction management**

- `processPurchase(options)` - Process purchase (debit buyer, credit seller) with auto transaction
- `processRefund(options)` - Process refund with auto transaction
- `processTransfer(options)` - Transfer credits between users with auto transaction
- `grantCredits(userId, amount, description?)` - Grant credits (admin) with auto transaction
- `claimDailyCredits(userId)` - Claim daily credits with auto transaction
- `getWalletSummary(userId, options?)` - Get wallet summary
- `getBalance(userId)` - Get current balance
- `getTransactions(userId, filters?)` - Get transaction history

**Key Principles:**
- Automatic transaction management (no need to manage BEGIN/COMMIT/ROLLBACK)
- Simplified API for common operations
- Use this for standalone operations or when starting a new transaction

### PurchaseOperations (Transaction-Aware)

**Specialized service for purchase operations within existing transactions**

- `processPurchaseCredits(client, options)` - Process purchase credits within existing transaction

**Key Principles:**
- Use when you're already in a transaction context
- Prevents nested transactions
- Optimized for marketplace purchase flows

### TransactionService

**Single Source of Truth for transaction recording**

- `recordTransaction(client, userId, amount, type, options)` - Record immutable transaction
- `getTransactions(userId, limit, client?)` - Get transaction history
- `getTransactionsWithFilters(userId, filters, client?)` - Get filtered transactions

**Key Principles:**
- Transactions are immutable (ledger pattern)
- All credit movements are recorded
- Supports filtering by type, date range

### WalletService

**Single Source of Truth for wallet management**

- `ensureWallet(userId, client)` - Ensure wallet exists (create if needed)
- `getWallet(userId, client?)` - Get wallet (read-only)
- `getWalletSummary(userId, options)` - Get wallet summary with transactions

**Key Principles:**
- Wallets are created automatically on first use
- Default starting balance: 250 credits
- All wallet operations are centralized here

## API Endpoints

### POST /api/v1/credits/claim
Claim daily free credits (with cooldown and weekly cap)

### GET /api/v1/credits/wallet
Get wallet summary (balance, transactions, optional purchases)

### GET /api/v1/credits/balance
Get current balance

### GET /api/v1/credits/transactions
Get transaction history with optional filters

## Usage in Other Domains

### Marketplace Domain

The marketplace domain uses the centralized credits domain for all credit operations:

#### Option 1: High-Level Facade (Recommended for New Code)

```typescript
import { CreditOperations } from '../../credits';

// Process purchase with automatic transaction management
const result = await CreditOperations.processPurchase({
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});
```

#### Option 2: Transaction-Aware (For Existing Transactions)

```typescript
import { PurchaseOperations } from '../../credits/services/purchaseOperations';

// Within existing transaction
const result = await PurchaseOperations.processPurchaseCredits(client, {
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});
```

#### Option 3: Low-Level (For Advanced Use Cases)

```typescript
import { CreditService, WalletService, TRANSACTION_TYPE } from '../../credits';

// Direct control within transaction
const wallet = await CreditService.adjustBalanceWithTransaction(
  client,
  userId,
  -price,
  {
    type: TRANSACTION_TYPE.PURCHASE_DEBIT,
    description: 'Purchase listing',
    relatedListingId: listingId,
    counterpartyId: sellerId,
  }
);
```

### Key Rules

1. **Never modify credit balances directly** - Always use credit services
2. **Choose the right service level:**
   - Use `CreditOperations` for standalone operations (automatic transaction management)
   - Use `PurchaseOperations` when already in a transaction
   - Use `CreditService` for advanced/low-level control
3. **Always record transactions** - All operations automatically record transactions
4. **Use constants** - Import `TRANSACTION_TYPE` from credits domain
5. **Transaction safety** - All operations are transaction-safe

## Constants

### Credit Claim Constants

```typescript
CREDIT_CLAIM.DAILY_CLAIM_AMOUNT = 200
CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS = 24
CREDIT_CLAIM.WEEKLY_CLAIM_CAP = 1200
CREDIT_CLAIM.DEFAULT_STARTING_BALANCE = 250
```

### Transaction Types

```typescript
TRANSACTION_TYPE.PURCHASE_DEBIT
TRANSACTION_TYPE.SALE_CREDIT
TRANSACTION_TYPE.CREDIT_GRANT
TRANSACTION_TYPE.REFUND
```

## Benefits

1. **Single Source of Truth** - All credit operations go through one domain
2. **Consistency** - Same validation and business rules everywhere
3. **Maintainability** - Changes to credit logic happen in one place
4. **Type Safety** - Centralized types prevent inconsistencies
5. **Testability** - Isolated domain is easy to test
6. **Scalability** - Easy to add new credit features

## Migration Notes

- Old credit services in `server/src/services/` are deprecated
- Marketplace domain services delegate to centralized credits domain
- All new credit operations should use the centralized domain

## Advanced Features

### Operation Builder Pattern

Fluent API for building operations with validation and idempotency:

```typescript
import { createOperation } from '../../credits';

// Simple purchase with validation
const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100, listingId: 'l1' })
  .validate()
  .execute();

// Purchase with idempotency
const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100 })
  .idempotent('unique-key-123')
  .validate()
  .metadata({ source: 'api', version: '1.0' })
  .execute();
```

### Operation Policies

Configurable policies for enforcing business rules:

```typescript
import { OperationPolicies } from '../../credits';

// Configure policies
OperationPolicies.configure({
  transfer: {
    minAmount: 10,
    maxAmount: 1000,
    rateLimit: {
      maxOperations: 5,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
  },
});

// Policies are automatically enforced in operations
```

### Operation Hooks

Pre/post operation hooks for extensibility:

```typescript
import { OperationHooksService } from '../../credits';

// Register hooks
OperationHooksService.register('purchase', {
  pre: [
    async (context) => {
      console.log('Before purchase:', context);
    },
  ],
  post: [
    async (context, result) => {
      console.log('After purchase:', result);
      // Send notification, update analytics, etc.
    },
  ],
  error: [
    async (context, error) => {
      console.error('Purchase error:', error);
      // Log to monitoring service
    },
  ],
});
```

### Enhanced Error Context

Better error messages with context:

```typescript
import { createInsufficientCreditsError } from '../../credits';

// Errors include context
try {
  await CreditOperations.processPurchase({ ... });
} catch (error) {
  if (error instanceof CreditOperationError) {
    console.log(error.getFormattedMessage());
    // "Insufficient credits for purchase | Balance: 50, Required: 100 | User: u1 | Operation: purchase"
  }
}
```

## Future Enhancements

- Credit expiration policies
- Credit purchase/gift cards
- Advanced analytics and reporting
- Credit operation rate limiting (built-in)
- Credit operation metrics and monitoring

