# Credits Domain Architecture

## Overview

The Credits Domain follows Domain-Driven Design principles with a clear separation of concerns and multiple service layers for different use cases.

## Architecture Layers

```
┌─────────────────────────────────────────┐
│      High-Level Facade                   │  ← CreditOperations
│  (Automatic Transaction Management)      │
├─────────────────────────────────────────┤
│   Transaction-Aware Services            │  ← PurchaseOperations
│   (Works Within Existing Transactions)   │
├─────────────────────────────────────────┤
│      Low-Level Services                  │  ← CreditService, TransactionService
│      (Direct Database Operations)        │
└─────────────────────────────────────────┘
```

## Service Layers

### Layer 1: Low-Level Services

**Purpose:** Direct database operations with maximum control

**Services:**
- `CreditService` - Credit balance operations
- `TransactionService` - Transaction recording and queries
- `WalletService` - Wallet management

**Use When:**
- You need maximum control
- Building custom flows
- Advanced use cases

**Example:**
```typescript
const { wallet, transactionId } = await CreditService.adjustBalanceWithTransaction(
  client,
  userId,
  amount,
  { type: TRANSACTION_TYPE.CREDIT_GRANT, description: 'Grant' }
);
```

### Layer 2: Transaction-Aware Services

**Purpose:** Operations that work within existing transactions

**Services:**
- `PurchaseOperations` - Purchase credit operations

**Use When:**
- You're already in a transaction context
- Marketplace purchase flows
- Complex multi-step operations

**Example:**
```typescript
const result = await PurchaseOperations.processPurchaseCredits(client, {
  buyerId, sellerId, amount, listingId, listingTitle
});
```

### Layer 3: High-Level Facade

**Purpose:** Simplified API with automatic transaction management

**Services:**
- `CreditOperations` - High-level operations facade

**Use When:**
- Standalone operations
- API endpoints
- New features
- Most common use cases

**Example:**
```typescript
const result = await CreditOperations.processPurchase({
  buyerId, sellerId, amount, listingId, listingTitle
});
```

## Domain Structure

```
credits/
├── constants.ts              # Single source of truth for constants
├── types/                    # TypeScript type definitions
│   ├── index.ts
│   └── operationResults.ts
├── services/                 # Business logic services
│   ├── creditService.ts      # Low-level credit operations
│   ├── transactionService.ts # Transaction recording
│   ├── walletService.ts      # Wallet management
│   ├── creditOperations.ts   # High-level facade
│   ├── purchaseOperations.ts # Transaction-aware operations
│   ├── operationValidator.ts # Pre-flight validation
│   ├── batchOperations.ts    # Batch processing
│   ├── idempotencyService.ts # Idempotency support
│   ├── operationBuilder.ts   # Fluent API builder
│   ├── operationPolicies.ts  # Policy management
│   └── operationHooks.ts     # Hook system
├── controllers/              # HTTP request handlers
│   └── creditController.ts
├── routes/                   # API route definitions
│   └── index.ts
├── dto/                      # Data Transfer Objects
│   └── credit.dto.ts
├── validators/               # Input validation
│   └── index.ts
└── utils/                    # Helper utilities
    ├── transactionHelpers.ts
    ├── serviceHelpers.ts
    └── errorContext.ts
```

## Core Principles

### 1. Single Source of Truth
All credit operations go through the centralized Credits Domain. No direct database access for credit operations.

### 2. Atomicity
All operations are transaction-safe. Either all succeed or all fail.

### 3. Immutability
Transactions are immutable. Once recorded, they cannot be modified.

### 4. Idempotency
Operations support idempotency keys for safe retries.

### 5. Validation
Pre-flight validation catches errors before transactions start.

### 6. Extensibility
Hooks and policies allow customization without modifying core code.

## Data Flow

### Purchase Flow

```
User Request
    ↓
CreditOperations.processPurchase()
    ↓
withTransaction() - Begin transaction
    ↓
OperationHooksService.executePreHooks()
    ↓
OperationPolicies.validateAmount()
    ↓
OperationPolicies.isUserAllowed()
    ↓
CreditService.getBalance() - Check balance
    ↓
CreditService.adjustBalanceWithTransaction() - Debit buyer
    ↓
CreditService.adjustBalanceWithTransaction() - Credit seller
    ↓
TransactionService.recordTransaction() - Record transactions
    ↓
OperationHooksService.executePostHooks()
    ↓
withTransaction() - Commit transaction
    ↓
Return result with transaction IDs
```

## Key Components

### CreditService
- Adjusts credit balances atomically
- Validates balance constraints
- Ensures wallets exist

### TransactionService
- Records immutable transactions
- Queries transaction history
- Supports filtering

### WalletService
- Manages wallet lifecycle
- Creates wallets automatically
- Provides wallet summaries

### CreditOperations
- High-level facade
- Automatic transaction management
- Integrated hooks and policies

### OperationValidator
- Pre-flight validation
- Balance checks
- User validation

### BatchOperations
- Atomic batch processing
- Single transaction for multiple operations

### IdempotencyService
- Safe operation retries
- Prevents duplicates

### OperationBuilder
- Fluent API builder
- Chainable interface

### OperationPolicies
- Centralized business rules
- Configurable policies

### OperationHooksService
- Pre/post/error hooks
- Extensibility system

## Database Schema

### credit_wallets
- `user_id` (PK) - User identifier
- `balance` - Current credit balance
- `updated_at` - Last update timestamp
- `created_at` - Creation timestamp

### credit_transactions
- `id` (PK) - Transaction identifier
- `user_id` - User identifier
- `amount` - Transaction amount
- `type` - Transaction type
- `description` - Transaction description
- `related_listing_id` - Related listing (optional)
- `counterparty_id` - Counterparty user (optional)
- `created_at` - Transaction timestamp

## Security Considerations

1. **Balance Validation** - Balances cannot go negative
2. **Transaction Isolation** - SERIALIZABLE isolation level for critical operations
3. **Idempotency** - Prevents duplicate operations
4. **Policy Enforcement** - Centralized policy validation
5. **User Validation** - User existence and permission checks

## Performance Considerations

1. **Transaction Batching** - Use batch operations for multiple operations
2. **Read-Only Transactions** - Use read-only transactions for queries
3. **Indexes** - Proper indexes on transaction queries
4. **Connection Pooling** - Efficient database connection management

## See Also

- [API Reference](../api-reference/README.md)
- [Usage Guides](../usage-guides/README.md)
- [Best Practices](../best-practices/README.md)

