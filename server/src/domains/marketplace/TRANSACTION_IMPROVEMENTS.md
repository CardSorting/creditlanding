# Marketplace Transaction Improvements

## Overview

This document describes the improvements made to the marketplace transaction system to follow industry best practices, implement a centralized approach, and improve maintainability.

## Key Improvements

### 1. Centralized Transaction Coordinator

Created `MarketplaceTransactionCoordinator` as the **single source of truth** for all marketplace transaction operations.

**Location:** `server/src/domains/marketplace/services/transactionCoordinator.ts`

**Benefits:**
- All transaction logic in one place
- Consistent error handling
- Proper transaction management
- Idempotency support
- Comprehensive validation

### 2. Single Source of Truth for Credits

All credit operations now use the centralized **Credits Domain** as the single source of truth:

- `Credits.CreditService` - All balance adjustments
- `Credits.TransactionService` - All transaction recording
- `Credits.WalletService` - All wallet management
- `Credits.PurchaseOperations` - Purchase-specific credit operations

**Removed Duplicates:**
- ❌ `marketplace/services/creditService.ts` (deleted)
- ❌ `marketplace/services/transactionService.ts` (deleted)

### 3. DRY Principles Applied

**Before:** Transaction logic was duplicated across multiple services
**After:** All transaction logic centralized in `MarketplaceTransactionCoordinator`

**Reduced Boilerplate:**
- Transaction management (BEGIN/COMMIT/ROLLBACK) handled by `withTransaction` helper
- Validation logic centralized
- Error handling standardized

### 4. Industry Best Practices

#### Saga Pattern
Multi-step transactions are coordinated through the transaction coordinator, ensuring atomicity.

#### Idempotency
- Idempotency keys supported for safe retries
- Existing purchases returned if idempotency key matches

#### Transaction Isolation
- Uses `SERIALIZABLE` isolation level for critical operations
- Prevents race conditions and ensures data consistency

#### Comprehensive Validation
- Pre-flight validation before transaction execution
- Detailed error messages for debugging
- Early idempotency checks to avoid unnecessary work

### 5. Improved Type Safety

**New Types:**
```typescript
interface PurchaseTransactionResult {
  purchase: MarketplacePurchase;
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransaction: CreditTransaction;
  sellerTransaction: CreditTransaction;
}

interface TransactionContext {
  client: PoolClient;
  listing: MarketplaceListing;
  buyerId: string;
  sellerId: string;
  amount: number;
  idempotencyKey?: string;
}

interface PurchaseValidationResult {
  listing: MarketplaceListing;
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  isValid: boolean;
  errors: string[];
}
```

### 6. Clear Separation of Concerns

**PurchaseService** - Now a thin facade that delegates to `MarketplaceTransactionCoordinator`
- Maintains backward compatibility
- Provides clean API surface
- All logic delegated to coordinator

**WalletService** - Delegates all credit operations to Credits Domain
- Marketplace-specific functionality (listings, summaries)
- Credit operations → Credits Domain

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│           MarketplaceTransactionCoordinator              │
│              (Single Source of Truth)                    │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌──────────────────┐
│ Credits Domain  │    │ Marketplace      │
│                 │    │ Services         │
│ - CreditService │    │                  │
│ - WalletService │    │ - StockService   │
│ - Transaction   │    │ - DropService    │
│   Service       │    │ - ListingService │
│ - PurchaseOps   │    │                  │
└─────────────────┘    └──────────────────┘
```

## Usage

### Before (Old Way)
```typescript
// Scattered logic, duplicate code
const result = await PurchaseService.executePurchase(listingId, buyerId);
```

### After (New Way)
```typescript
// Centralized, clear, maintainable
const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);

// Or use the facade (backward compatible)
const result = await PurchaseService.executePurchase(listingId, buyerId);
```

## Migration Guide

### For New Code
Use `MarketplaceTransactionCoordinator` directly:
```typescript
import { MarketplaceTransactionCoordinator } from '@/domains/marketplace';

const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);
```

### For Existing Code
No changes needed - `PurchaseService.executePurchase()` still works and delegates to the coordinator.

## Benefits Summary

✅ **Single Source of Truth** - All transaction logic in one place
✅ **DRY** - No code duplication
✅ **Maintainable** - Clear structure, easy to understand
✅ **Type Safe** - Comprehensive TypeScript types
✅ **Industry Standards** - Saga pattern, idempotency, proper isolation
✅ **Error Handling** - Comprehensive validation and error messages
✅ **Backward Compatible** - Existing code continues to work

## Future Improvements

1. **Transaction Events** - Add event system for transaction lifecycle
2. **Metrics** - Add transaction metrics and monitoring
3. **Audit Log** - Enhanced audit logging for compliance
4. **Retry Logic** - Automatic retry for transient failures
5. **Compensation** - Saga compensation patterns for complex flows

