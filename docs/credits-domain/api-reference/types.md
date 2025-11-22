# Type Definitions

Complete TypeScript type definitions for the Credits Domain.

## Core Types

### CreditWallet

```typescript
interface CreditWallet {
  user_id: string;
  balance: number;
  updated_at: Date;
  created_at: Date;
}
```

### CreditTransaction

```typescript
interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  description?: string | null;
  related_listing_id?: string | null;
  counterparty_id?: string | null;
  created_at: Date;
}
```

### TransactionType

```typescript
type TransactionType = 
  | 'purchase_debit'
  | 'sale_credit'
  | 'credit_grant'
  | 'refund';
```

## Operation Types

### PurchaseOperationOptions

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

### RefundOperationOptions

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

### TransferOperationOptions

```typescript
interface TransferOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  description?: string;
}
```

## Result Types

### PurchaseOperationResult

```typescript
interface PurchaseOperationResult {
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransactionId: string;
  sellerTransactionId: string;
  amount: number;
  listingId?: string;
}
```

### RefundOperationResult

```typescript
interface RefundOperationResult {
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
  amount: number;
  originalTransactionId?: string;
}
```

### TransferOperationResult

```typescript
interface TransferOperationResult {
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
  amount: number;
}
```

### GrantOperationResult

```typescript
interface GrantOperationResult {
  wallet: CreditWallet;
  transactionId: string;
  amount: number;
}
```

## Validation Types

### ValidationResult

```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
```

## Policy Types

### OperationPolicy

```typescript
interface OperationPolicy {
  minAmount?: number;
  maxAmount?: number;
  allowedUsers?: string[];
  blockedUsers?: string[];
  rateLimit?: {
    maxOperations: number;
    windowMs: number;
  };
  requireApproval?: boolean;
}
```

### PolicyConfig

```typescript
interface PolicyConfig {
  purchase?: OperationPolicy;
  refund?: OperationPolicy;
  transfer?: OperationPolicy;
  grant?: OperationPolicy;
  claim?: OperationPolicy;
}
```

## Hook Types

### HookContext

```typescript
interface HookContext {
  operation: string;
  userId?: string;
  amount?: number;
  [key: string]: any;
}
```

### OperationHooks

```typescript
interface OperationHooks {
  pre?: PreHook[];
  post?: PostHook[];
  error?: ErrorHook[];
}
```

## Error Types

### ErrorContext

```typescript
interface ErrorContext {
  operation: string;
  userId?: string;
  amount?: number;
  counterpartyId?: string;
  listingId?: string;
  balance?: number;
  required?: number;
  [key: string]: any;
}
```

### CreditOperationError

```typescript
class CreditOperationError extends BadRequestError {
  context: ErrorContext;
  getFormattedMessage(): string;
}
```

## Query Types

### TransactionQueryParams

```typescript
interface TransactionQueryParams {
  userId: string;
  limit?: number;
  offset?: number;
  type?: TransactionType;
  startDate?: Date;
  endDate?: Date;
}
```

## Batch Types

### BatchOperation

```typescript
interface BatchOperation {
  id: string;
  type: 'grant' | 'purchase' | 'transfer' | 'refund';
  options: any;
}
```

### BatchOperationResult

```typescript
interface BatchOperationResult {
  successful: Array<{
    operationId: string;
    result: any;
  }>;
  failed: Array<{
    operationId: string;
    error: string;
  }>;
  total: number;
  successCount: number;
  failureCount: number;
}
```

## See Also

- [Services](./services.md) - Service API reference
- [Constants](./constants.md) - Available constants

