# Constants Reference

Complete constants and configuration values for the Credits Domain.

## Credit Claim Constants

```typescript
CREDIT_CLAIM = {
  DAILY_CLAIM_AMOUNT: 200,
  DAILY_CLAIM_COOLDOWN_HOURS: 24,
  WEEKLY_CLAIM_CAP: 1200,
  DEFAULT_STARTING_BALANCE: 250,
}
```

### DAILY_CLAIM_AMOUNT
Amount of credits granted per daily claim.

**Value:** `200`

### DAILY_CLAIM_COOLDOWN_HOURS
Cooldown period in hours between daily claims.

**Value:** `24`

### WEEKLY_CLAIM_CAP
Maximum credits that can be claimed per week.

**Value:** `1200`

### DEFAULT_STARTING_BALANCE
Default starting balance for new wallets.

**Value:** `250`

---

## Transaction Types

```typescript
TRANSACTION_TYPE = {
  PURCHASE_DEBIT: 'purchase_debit',
  SALE_CREDIT: 'sale_credit',
  CREDIT_GRANT: 'credit_grant',
  REFUND: 'refund',
}
```

### PURCHASE_DEBIT
Credits debited for a purchase.

**Value:** `'purchase_debit'`

### SALE_CREDIT
Credits credited from a sale.

**Value:** `'sale_credit'`

### CREDIT_GRANT
Credits granted (daily claim, admin grant).

**Value:** `'credit_grant'`

### REFUND
Credits refunded.

**Value:** `'refund'`

---

## Transaction Settings

```typescript
TRANSACTION = {
  ISOLATION_LEVEL: 'SERIALIZABLE',
  DEFAULT_HISTORY_LIMIT: 25,
  MAX_HISTORY_LIMIT: 100,
}
```

### ISOLATION_LEVEL
Transaction isolation level for critical operations.

**Value:** `'SERIALIZABLE'`

### DEFAULT_HISTORY_LIMIT
Default transaction history limit.

**Value:** `25`

### MAX_HISTORY_LIMIT
Maximum transaction history limit.

**Value:** `100`

---

## Error Messages

```typescript
ERROR_MESSAGES = {
  DATABASE_CONNECTION_UNAVAILABLE: 'Database connection not available',
  INVALID_CREDIT_DELTA: 'Credit delta must be an integer',
  ZERO_AMOUNT: 'Amount must be non-zero',
  DAILY_CLAIM_COOLDOWN: 'You can only claim free credits once every 24 hours',
  WEEKLY_CLAIM_CAP_REACHED: 'Weekly free-credit cap reached. Try again next week.',
  FAILED_WALLET_UPDATE: 'Failed to update wallet',
  INSUFFICIENT_CREDITS_FOR_OPERATION: 'Insufficient credits for this operation',
  TRANSACTION_AMOUNT_MUST_BE_INTEGER: 'Transaction amount must be an integer',
  TRANSACTION_AMOUNT_MUST_BE_NON_ZERO: 'Transaction amount must be non-zero',
  WALLET_NOT_FOUND: 'Wallet not found',
}
```

---

## Usage

```typescript
import { CREDIT_CLAIM, TRANSACTION_TYPE, TRANSACTION, ERROR_MESSAGES } from '../../domains/credits';

// Use constants
const dailyAmount = CREDIT_CLAIM.DAILY_CLAIM_AMOUNT;
const txType = TRANSACTION_TYPE.PURCHASE_DEBIT;
const isolation = TRANSACTION.ISOLATION_LEVEL;
const errorMsg = ERROR_MESSAGES.INSUFFICIENT_CREDITS_FOR_OPERATION;
```

---

## See Also

- [Types](./types.md) - Type definitions
- [Services](./services.md) - Service API reference

