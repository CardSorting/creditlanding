# Credit System - Deep Analysis & Critical Issues

## Executive Summary

After an exhaustive deep-dive investigation of the credit system, I've identified **18+ critical issues** that could cause financial inconsistencies, race conditions, data loss, and poor user experience.

## Critical Issues Found

### 1. Balance Check Race Condition ⚠️ CRITICAL

**Location**: `server/src/domains/credits/services/creditOperations.ts:99-103`

**Issue**: Balance is checked before adjustment, but balance can change between check and adjustment.

**Current Code**:
```typescript
// Check buyer balance
const buyerBalance = await CreditService.getBalance(buyerId, client);
if (buyerBalance < amount) {
  throw createInsufficientCreditsError(...);
}

// Later, adjust balance
await CreditService.adjustBalanceWithTransaction(...);
```

**Problem**: 
- Check-then-act pattern
- Balance could change between check and adjustment
- Even with SERIALIZABLE isolation, this pattern is risky

**Impact**: 
- Insufficient balance errors during execution
- Double-spending vulnerabilities
- Financial inconsistencies

**Fix**: Use database constraint or check balance in UPDATE statement

### 2. Negative Balance Check After Update ⚠️ CRITICAL

**Location**: `server/src/domains/credits/services/creditService.ts:56-58`

**Issue**: Balance check happens AFTER update, balance could go negative temporarily.

**Current Code**:
```typescript
const updated = await client.query<CreditWallet>(
  `UPDATE credit_wallets SET balance = balance + $1 WHERE user_id = $2 RETURNING *`,
  [delta, userId]
);

if (wallet.balance < 0) {
  throw new BadRequestError(...);
}
```

**Problem**:
- Balance could be negative before check
- No database constraint preventing negative balance
- Race condition window

**Impact**: 
- Negative balances possible
- Financial inconsistencies
- Data integrity issues

**Fix**: Add database constraint or check in UPDATE WHERE clause

### 3. Daily Claim Race Condition ⚠️ CRITICAL

**Location**: `server/src/domains/credits/services/creditService.ts:94-134`

**Issue**: Multiple concurrent claims could both pass validation and succeed.

**Current Code**:
```typescript
// Check cooldown
const recentClaim = await client.query(...);
if (parseCount(recentClaim.rows) > 0) {
  throw new BadRequestError(...);
}

// Check weekly cap
const weeklyTotal = await client.query(...);
if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
  throw new BadRequestError(...);
}

// Process claim (no lock)
await this.adjustBalanceWithTransaction(...);
```

**Problem**:
- Two concurrent claims could both pass validation
- Both could succeed
- Weekly cap could be exceeded

**Impact**: 
- Duplicate claims
- Weekly cap violations
- Financial losses

**Fix**: Use row-level locking or unique constraint

### 4. Weekly Cap Calculation Race Condition ⚠️ HIGH

**Location**: `server/src/domains/credits/services/creditService.ts:118-133`

**Issue**: SUM calculation could allow multiple claims to exceed cap if concurrent.

**Current Code**:
```typescript
const weeklyTotal = await client.query<{ total: string }>(
  `SELECT COALESCE(SUM(amount), 0) as total FROM credit_transactions ...`
);

const claimedThisWeek = safeParseInt(weeklyTotal.rows[0]?.total);
if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
  throw new BadRequestError(...);
}
```

**Problem**:
- SUM calculated without lock
- Multiple concurrent claims could all pass
- Cap could be exceeded

**Impact**: 
- Weekly cap violations
- Financial losses
- Unfair advantage

**Fix**: Use row-level locking or database constraint

### 5. No Row Locking in adjustBalance ⚠️ HIGH

**Location**: `server/src/domains/credits/services/creditService.ts:41-49`

**Issue**: `adjustBalance` doesn't use `FOR UPDATE` to lock the row.

**Current Code**:
```typescript
const updated = await client.query<CreditWallet>(
  `UPDATE credit_wallets SET balance = balance + $1 WHERE user_id = $2 RETURNING *`,
  [delta, userId]
);
```

**Problem**:
- Relies only on transaction isolation
- No explicit row lock
- Could cause race conditions

**Impact**: 
- Race conditions
- Balance inconsistencies
- Double-spending risks

**Fix**: Lock row before update or use SELECT FOR UPDATE

### 6. Transaction Recording After Balance ⚠️ HIGH

**Location**: `server/src/domains/credits/services/creditService.ts:68-89`

**Issue**: Transaction is recorded AFTER balance adjustment.

**Current Code**:
```typescript
static async adjustBalanceWithTransaction(...) {
  const wallet = await this.adjustBalance(client, userId, delta);
  
  const transactionId = await TransactionService.recordTransaction(...);
  // If this fails, balance is already adjusted but no transaction recorded
}
```

**Problem**:
- Balance adjusted before transaction recorded
- If transaction recording fails, balance is wrong
- No rollback mechanism

**Impact**: 
- Inconsistent state
- Missing transaction records
- Audit trail gaps

**Fix**: Use database trigger or record transaction first

### 7. Wallet Creation Race Condition ⚠️ MEDIUM

**Location**: `server/src/domains/credits/services/walletService.ts:28-51`

**Issue**: Wallet creation uses `ON CONFLICT DO NOTHING` but then selects without lock.

**Current Code**:
```typescript
const walletResult = await client.query<CreditWallet>(
  `SELECT * FROM credit_wallets WHERE user_id = $1 FOR UPDATE`,
  [userId]
);

if (walletResult.rows.length > 0) {
  return walletResult.rows[0];
}

await client.query(
  `INSERT INTO credit_wallets ... ON CONFLICT (user_id) DO NOTHING`,
  [userId, CREDIT_CLAIM.DEFAULT_STARTING_BALANCE]
);

const created = await client.query<CreditWallet>(
  `SELECT * FROM credit_wallets WHERE user_id = $1`, // No FOR UPDATE
  [userId]
);
```

**Problem**:
- Race condition between INSERT and SELECT
- Two concurrent creates could both insert
- Second SELECT might not see the insert

**Impact**: 
- Duplicate wallet creation attempts
- Inconsistent state
- Errors

**Fix**: Use INSERT ... RETURNING or better locking

### 8. Batch Operations Inefficiency ⚠️ MEDIUM

**Location**: `server/src/domains/credits/services/batchOperations.ts:42-75`

**Issue**: Continues processing all operations even if one fails, then rolls back all.

**Current Code**:
```typescript
for (const operation of operations) {
  try {
    // Process operation
    successful.push(...);
  } catch (error: any) {
    failed.push(...);
    // Continue processing other operations
  }
}

// If any operation failed, rollback all (atomic)
if (failed.length > 0) {
  throw new BadRequestError(...);
}
```

**Problem**:
- Wastes resources processing operations that will be rolled back
- No early exit
- Inefficient

**Impact**: 
- Performance issues
- Resource waste
- Poor UX

**Fix**: Fail fast or implement partial success

### 9. Balance Validation Edge Cases ⚠️ MEDIUM

**Location**: `server/src/domains/credits/services/creditService.ts:161-167`

**Issue**: No validation that balance is a valid number or handling of edge cases.

**Current Code**:
```typescript
static async getBalance(userId: string, clientOrPool?: PoolClient): Promise<number> {
  const wallet = await WalletService.getWallet(userId, clientOrPool);
  return wallet?.balance || 0;
}
```

**Problem**:
- No validation of balance type
- Could return NaN or invalid values
- No null/undefined handling

**Impact**: 
- Invalid balance values
- Calculation errors
- Type safety issues

**Fix**: Add validation and type guards

### 10. Weekly Cap SQL Injection Risk ⚠️ MEDIUM

**Location**: `server/src/domains/credits/services/creditService.ts:108`

**Issue**: SQL string interpolation instead of parameterized query.

**Current Code**:
```typescript
const recentClaim = await client.query<{ count: string }>(
  `SELECT COUNT(*) as count FROM credit_transactions
   WHERE user_id = $1 AND type = $2 AND description = 'daily_claim'
   AND created_at > (CURRENT_TIMESTAMP - INTERVAL '${CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS} HOURS')`,
  [userId, TRANSACTION_TYPE.CREDIT_GRANT]
);
```

**Problem**:
- String interpolation in SQL
- Could be vulnerable if constant changes
- Not parameterized

**Impact**: 
- Potential SQL injection (low risk, but bad practice)
- Code maintainability issues

**Fix**: Use parameterized query

### 11. Transaction Amount Validation ⚠️ LOW

**Location**: `server/src/domains/credits/validators/index.ts:10-18`

**Issue**: Only validates integer and non-zero, no range checks.

**Current Code**:
```typescript
export function validateCreditAmount(amount: number): void {
  if (!Number.isInteger(amount)) {
    throw new BadRequestError('Credit amount must be an integer');
  }
  if (amount === 0) {
    throw new BadRequestError('Amount must be non-zero');
  }
}
```

**Problem**:
- No maximum amount check
- No minimum amount check (except non-zero)
- Could allow extremely large amounts

**Impact**: 
- Potential overflow
- Invalid transactions
- Data integrity issues

**Fix**: Add range validation

### 12. No Idempotency in Operations ⚠️ LOW

**Location**: `server/src/domains/credits/services/creditOperations.ts`

**Issue**: Operations don't check for idempotency keys (though IdempotencyService exists).

**Problem**:
- Retrying failed operations can cause duplicates
- No idempotency checking
- Could cause double charges

**Impact**:
- Duplicate transactions
- Double charges
- Financial issues

**Fix**: Integrate IdempotencyService

### 13. Error Context Loss ⚠️ LOW

**Location**: Multiple locations

**Issue**: Errors don't preserve full context for debugging.

**Problem**:
- Limited error context
- Hard to debug
- No error tracking

**Impact**:
- Debugging difficulties
- Limited observability

**Fix**: Add structured error logging

### 14. Balance Precision Issues ⚠️ LOW

**Location**: `server/src/domains/credits/services/creditService.ts`

**Issue**: No explicit handling of balance precision (though credits are integers).

**Problem**:
- Could have precision issues if balance type changes
- No explicit validation

**Impact**:
- Potential precision errors
- Calculation issues

**Fix**: Add explicit precision handling

### 15. Weekly Cap Timezone Issues ⚠️ LOW

**Location**: `server/src/domains/credits/services/creditService.ts:125`

**Issue**: Weekly cap calculation uses `INTERVAL '7 DAYS'` which might have timezone issues.

**Current Code**:
```typescript
AND created_at > (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
```

**Problem**:
- No timezone handling
- Could cause incorrect cap calculations
- Server/client timezone differences

**Impact**:
- Incorrect weekly cap enforcement
- User frustration

**Fix**: Use UTC consistently

### 16. Transaction History Limit ⚠️ LOW

**Location**: `server/src/domains/credits/services/transactionService.ts:56`

**Issue**: Default limit of 25, no pagination support.

**Problem**:
- Limited history access
- No pagination
- Poor UX for users with many transactions

**Impact**:
- Limited transaction history
- Poor UX

**Fix**: Add pagination support

### 17. No Operation Timeout ⚠️ LOW

**Location**: `server/src/domains/credits/utils/transactionHelpers.ts:20-52`

**Issue**: Transactions have no timeout, can hang indefinitely.

**Problem**:
- No timeout mechanism
- Can hang forever
- Poor UX

**Impact**:
- Hanging operations
- Resource waste
- Poor UX

**Fix**: Add operation timeout

### 18. Batch Operations Error Handling ⚠️ LOW

**Location**: `server/src/domains/credits/services/batchOperations.ts:68-74`

**Issue**: Errors caught but context lost.

**Problem**:
- Error message only
- No error context
- Hard to debug

**Impact**:
- Debugging difficulties
- Limited error information

**Fix**: Preserve error context

## Priority Ranking

### Critical (Fix Immediately)
1. Balance check race condition
2. Negative balance check after update
3. Daily claim race condition
4. Weekly cap calculation race condition

### High Priority (Fix Soon)
5. No row locking in adjustBalance
6. Transaction recording after balance
7. Wallet creation race condition
8. Batch operations inefficiency

### Medium Priority (Fix When Possible)
9. Balance validation edge cases
10. Weekly cap SQL injection risk
11. Transaction amount validation
12. No idempotency in operations

### Low Priority (Nice to Have)
13. Error context loss
14. Balance precision issues
15. Weekly cap timezone issues
16. Transaction history limit
17. No operation timeout
18. Batch operations error handling

## Detailed Analysis

### Balance Check Race Condition Example

```typescript
// Transaction 1: Purchase 80 credits
// Balance check: 100 >= 80 ✓

// Transaction 2: Purchase 30 credits (concurrent)
// Balance check: 100 >= 30 ✓

// Transaction 1 executes: Balance becomes 20
// Transaction 2 executes: Balance becomes -10 (ERROR!)
// Result: Negative balance, insufficient balance error
```

### Daily Claim Race Condition Example

```typescript
// User clicks claim button twice rapidly
// Claim 1: Checks cooldown - none found ✓
// Claim 2: Checks cooldown - none found ✓ (both check before either completes)

// Claim 1: Processes claim
// Claim 2: Processes claim
// Result: Two claims succeed, weekly cap exceeded
```

## Recommended Fixes

See [CREDITS_DEEP_FIXES.md](./CREDITS_DEEP_FIXES.md) for implementation details.

