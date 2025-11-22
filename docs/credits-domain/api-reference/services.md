# Service API Reference

Complete service method documentation for the Credits Domain.

## CreditOperations

High-level facade for credit operations with automatic transaction management.

### processPurchase(options)

Process a purchase transaction (debit buyer, credit seller).

**Parameters:**
```typescript
interface PurchaseOperationOptions {
  buyerId: string;
  sellerId: string;
  amount: number;
  listingId?: string;
  listingTitle?: string;
  description?: string;
}
```

**Returns:**
```typescript
Promise<{
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransactionId: string;
  sellerTransactionId: string;
}>
```

**Example:**
```typescript
const result = await CreditOperations.processPurchase({
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});
```

---

### processRefund(options)

Process a refund transaction (reverse a purchase).

**Parameters:**
```typescript
interface RefundOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  originalTransactionId?: string;
  listingId?: string;
  description?: string;
}
```

**Returns:**
```typescript
Promise<{
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
}>
```

---

### processTransfer(options)

Process a credit transfer between users.

**Parameters:**
```typescript
interface TransferOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  description?: string;
}
```

**Returns:**
```typescript
Promise<{
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
}>
```

---

### grantCredits(userId, amount, description?)

Grant credits to a user (admin operation).

**Parameters:**
- `userId: string` - User ID
- `amount: number` - Amount to grant
- `description?: string` - Optional description

**Returns:**
```typescript
Promise<CreditWallet>
```

---

### claimDailyCredits(userId)

Claim daily free credits with cooldown and weekly cap validation.

**Parameters:**
- `userId: string` - User ID

**Returns:**
```typescript
Promise<CreditWallet>
```

---

### getBalance(userId)

Get current credit balance.

**Parameters:**
- `userId: string` - User ID

**Returns:**
```typescript
Promise<number>
```

---

### getWalletSummary(userId, options?)

Get wallet summary with transactions and optional purchases.

**Parameters:**
- `userId: string` - User ID
- `options?: { transactionLimit?: number; includePurchases?: boolean }`

**Returns:**
```typescript
Promise<{
  balance: number;
  transactions: CreditTransaction[];
  purchases?: Array<{...}>;
}>
```

---

### getTransactions(userId, filters?)

Get transaction history with filters.

**Parameters:**
- `userId: string` - User ID
- `filters?: { limit?: number; offset?: number; type?: TransactionType; startDate?: Date; endDate?: Date }`

**Returns:**
```typescript
Promise<CreditTransaction[]>
```

---

## CreditService

Low-level service for credit balance operations.

### adjustBalance(client, userId, delta)

Adjust credit balance (atomic operation).

**Parameters:**
- `client: PoolClient` - Database client
- `userId: string` - User ID
- `delta: number` - Amount to adjust (positive = credit, negative = debit)

**Returns:**
```typescript
Promise<CreditWallet>
```

---

### adjustBalanceWithTransaction(client, userId, delta, options)

Adjust balance and record transaction atomically.

**Parameters:**
- `client: PoolClient` - Database client
- `userId: string` - User ID
- `delta: number` - Amount to adjust
- `options: AdjustBalanceOptions` - Transaction options

**Returns:**
```typescript
Promise<{ wallet: CreditWallet; transactionId: string }>
```

---

### claimDailyCredits(client, userId)

Process daily credit claim with validation.

**Parameters:**
- `client: PoolClient` - Database client
- `userId: string` - User ID

**Returns:**
```typescript
Promise<CreditWallet>
```

---

### getBalance(userId, clientOrPool?)

Get current wallet balance.

**Parameters:**
- `userId: string` - User ID
- `clientOrPool?: PoolClient` - Optional database client

**Returns:**
```typescript
Promise<number>
```

---

## TransactionService

Service for transaction recording and queries.

### recordTransaction(client, userId, amount, type, options)

Record a credit transaction (immutable ledger entry).

**Parameters:**
- `client: PoolClient` - Database client
- `userId: string` - User ID
- `amount: number` - Transaction amount
- `type: TransactionType` - Transaction type
- `options?: TransactionOptions` - Transaction options

**Returns:**
```typescript
Promise<string> // Transaction ID
```

---

### getTransactions(userId, limit?, clientOrPool?)

Get transaction history for a user.

**Parameters:**
- `userId: string` - User ID
- `limit?: number` - Number of transactions (default: 25)
- `clientOrPool?: PoolClient` - Optional database client

**Returns:**
```typescript
Promise<CreditTransaction[]>
```

---

### getTransactionsWithFilters(userId, filters, clientOrPool?)

Get transactions with filters.

**Parameters:**
- `userId: string` - User ID
- `filters: TransactionQueryParams` - Filter options
- `clientOrPool?: PoolClient` - Optional database client

**Returns:**
```typescript
Promise<CreditTransaction[]>
```

---

## WalletService

Service for wallet management.

### ensureWallet(userId, client)

Ensure a wallet exists for a user, creating it if necessary.

**Parameters:**
- `userId: string` - User ID
- `client: PoolClient` - Database client

**Returns:**
```typescript
Promise<CreditWallet>
```

---

### getWallet(userId, clientOrPool?)

Get wallet (read-only).

**Parameters:**
- `userId: string` - User ID
- `clientOrPool?: PoolClient` - Optional database client

**Returns:**
```typescript
Promise<CreditWallet | null>
```

---

### getWalletSummary(userId, options?)

Get wallet summary with transactions.

**Parameters:**
- `userId: string` - User ID
- `options?: { transactionLimit?: number; includePurchases?: boolean }`

**Returns:**
```typescript
Promise<{
  balance: number;
  transactions: CreditTransaction[];
  purchases?: Array<{...}>;
}>
```

---

## PurchaseOperations

Transaction-aware service for purchase operations.

### processPurchaseCredits(client, options)

Process purchase credit operations within an existing transaction.

**Parameters:**
- `client: PoolClient` - Database client (must be in transaction)
- `options: PurchaseCreditOperationOptions` - Purchase options

**Returns:**
```typescript
Promise<{
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransactionId: string;
  sellerTransactionId: string;
}>
```

---

## OperationBuilder

Fluent API builder for credit operations.

### createOperation()

Create a new operation builder.

**Returns:**
```typescript
OperationBuilder
```

**Example:**
```typescript
const result = await createOperation()
  .purchase({ buyerId: 'u1', sellerId: 'u2', amount: 100 })
  .idempotent()
  .validate()
  .execute();
```

---

## See Also

- [Types](./types.md) - Type definitions
- [Constants](./constants.md) - Available constants
- [Usage Guides](../usage-guides/README.md) - Usage examples

