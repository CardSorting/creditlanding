# Marketplace Transactions - Technical Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Transaction Flow](#transaction-flow)
4. [Saga Pattern Implementation](#saga-pattern-implementation)
5. [State Management](#state-management)
6. [Error Handling](#error-handling)
7. [API Reference](#api-reference)
8. [Usage Examples](#usage-examples)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)

---

## Overview

The marketplace transaction system implements an industry-standard **Saga pattern** for managing complex, multi-step purchase transactions. The system ensures atomicity, consistency, and reliability through:

- **Saga Orchestrator**: Coordinates multi-step transactions with automatic compensation
- **State Management**: Centralized, immutable transaction state
- **Error Handling**: Consistent error types and recovery strategies
- **Idempotency**: Safe retries with idempotency keys
- **Compensating Transactions**: Automatic rollback on failure

### Key Components

| Component | Purpose | Location |
|-----------|---------|----------|
| `MarketplaceTransactionCoordinator` | Main entry point for all transactions | `services/transactionCoordinator.ts` |
| `SagaOrchestrator` | Executes saga pattern with compensation | `services/sagaOrchestrator.ts` |
| `TransactionStateManager` | Manages transaction state | `services/transactionState.ts` |
| `TransactionStepBuilder` | Creates transaction steps | `services/transactionStepBuilder.ts` |
| `TransactionErrorFactory` | Creates consistent errors | `services/transactionErrors.ts` |

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              MarketplaceTransactionCoordinator               │
│              (Single Source of Truth)                       │
│                                                              │
│  • executePurchase() - Main entry point                     │
│  • validatePurchase() - Pre-flight validation              │
│  • checkIdempotency() - Idempotency handling                │
│  • processPurchaseTransaction() - Core processing           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    SagaOrchestrator                         │
│                                                              │
│  • State Machine (PENDING → IN_PROGRESS → COMPLETED)       │
│  • Step Execution with Retry Logic                         │
│  • Automatic Compensation on Failure                        │
│  • Step Result Tracking                                     │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Transaction Steps (Saga Steps)                │
│                                                              │
│  1. processCreditsStep - Debit buyer, credit seller        │
│  2. recordPurchaseStep - Create purchase record             │
│  3. updateStockStep - Decrement stock                       │
│  4. createOwnershipTokenStep - Create NFT ownership         │
└─────────────────────────────────────────────────────────────┘
```

### State Management Flow

```
Initial State
    ↓
[Load Wallets]
    ↓
[Build Initial State]
    ↓
[Execute Saga]
    ├─→ Step 1: Process Credits
    ├─→ Step 2: Record Purchase
    ├─→ Step 3: Update Stock
    └─→ Step 4: Create Ownership Token
    ↓
[Extract Results]
    ↓
[Load Transactions]
    ↓
[Build Final State]
    ↓
[Extract Result]
    ↓
Final Result
```

### Compensation Flow (on Failure)

```
Step Execution Fails
    ↓
[Compensate Step 4] (if executed)
    ↓
[Compensate Step 3] (if executed)
    ↓
[Compensate Step 2] (if executed)
    ↓
[Compensate Step 1] (if executed)
    ↓
[Database Transaction Rollback]
    ↓
Error Returned
```

---

## Transaction Flow

### Complete Purchase Flow

```typescript
// 1. Entry Point
const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey // optional
);

// 2. Internal Flow
// a. Check idempotency (if key provided)
// b. Validate purchase eligibility
// c. Build initial state
// d. Execute saga with steps
// e. Build final state
// f. Return result
```

### Step-by-Step Execution

1. **Validation Phase**
   - Fetch listing with lock (`FOR UPDATE`)
   - Load buyer and seller wallets
   - Run validation rules (status, stock, balance, etc.)

2. **Idempotency Check**
   - Check for existing purchase with idempotency key
   - Return existing result if found

3. **State Initialization**
   - Build initial transaction state
   - Load wallets
   - Set up transaction context

4. **Saga Execution**
   - Execute steps sequentially
   - Store step results in state
   - Handle retries with exponential backoff
   - Compensate on failure

5. **Result Extraction**
   - Load transaction records
   - Build complete state
   - Extract and return result

---

## Saga Pattern Implementation

### Saga Status States

```typescript
enum SagaStatus {
  PENDING = 'pending',        // Initial state
  IN_PROGRESS = 'in_progress', // Executing steps
  COMPLETED = 'completed',     // All steps succeeded
  COMPENSATING = 'compensating', // Rolling back
  COMPENSATED = 'compensated',   // Rollback complete
  FAILED = 'failed'             // Execution failed
}
```

### Saga Step Structure

```typescript
interface SagaStep<TInput, TOutput> {
  name: string;  // Unique step identifier
  
  // Execute the step
  execute: (input: TInput, state: TransactionState) => Promise<TOutput>;
  
  // Compensate (rollback) the step
  compensate?: (input: TInput, output: TOutput, state: TransactionState) => Promise<void>;
  
  // Validate step can be executed
  validate?: (input: TInput, state: TransactionState) => Promise<boolean>;
  
  // Retry configuration
  retry?: {
    maxAttempts: number;
    backoffMs: number;
  };
}
```

### Transaction Steps

#### 1. Process Credits Step
- **Purpose**: Debit buyer, credit seller
- **Compensation**: Relies on database transaction rollback
- **Retry**: 3 attempts with exponential backoff

#### 2. Record Purchase Step
- **Purpose**: Create purchase record in database
- **Compensation**: Delete purchase record
- **Retry**: 1 attempt (no retry needed)

#### 3. Update Stock Step
- **Purpose**: Decrement listing stock
- **Compensation**: Increment stock back
- **Retry**: 1 attempt

#### 4. Create Ownership Token Step
- **Purpose**: Create NFT ownership token (drops only)
- **Compensation**: Delete ownership token
- **Retry**: 1 attempt

---

## State Management

### Transaction State Structure

```typescript
interface TransactionState {
  // Core entities
  listing: MarketplaceListing;
  buyerId: string;
  sellerId: string;
  amount: number;
  
  // Wallets
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  
  // Transactions (optional during construction)
  buyerTransaction?: CreditTransaction;
  sellerTransaction?: CreditTransaction;
  
  // Purchase record (optional during construction)
  purchase?: MarketplacePurchase;
  
  // Metadata
  idempotencyKey?: string;
  client: PoolClient;
  
  // Step results (for saga execution)
  stepResults?: Record<string, any>;
}
```

### State Building

```typescript
// Build initial state
const initialState = TransactionStateManager.createBuilder(client)
  .withListing(listing)
  .withBuyer(buyerId)
  .withWallets(buyerWallet, sellerWallet)
  .withIdempotencyKey(idempotencyKey)
  .build();

// Build complete state (with all entities)
const finalState = TransactionStateManager.createBuilder(client)
  .withListing(listing)
  .withBuyer(buyerId)
  .withWallets(buyerWallet, sellerWallet)
  .withTransactions(buyerTransaction, sellerTransaction)
  .withPurchase(purchase)
  .withIdempotencyKey(idempotencyKey)
  .buildComplete();
```

### State Validation

```typescript
// Validate state completeness
const validation = TransactionStateManager.validateState(state, requireComplete);

if (!validation.isValid) {
  // Handle validation errors
  console.error(validation.errors);
}
```

### Immutable State Updates

```typescript
// Update state immutably
const updatedState = TransactionStateManager.updateState(currentState, {
  purchase: newPurchase,
  buyerTransaction: newTransaction,
});
```

---

## Error Handling

### Error Types

All transaction errors use `TransactionErrorFactory` for consistency:

```typescript
// Validation errors
TransactionErrorFactory.createValidationError(errors: string[])

// Transaction processing errors
TransactionErrorFactory.createTransactionProcessingError(step?: string, error?: Error)

// Saga execution errors
TransactionErrorFactory.createSagaExecutionError(status: string, step?: string, compensationResults?: Map)

// State validation errors
TransactionErrorFactory.createStateValidationError(errors: string[])

// Specific errors
TransactionErrorFactory.createInsufficientCreditsError(balance: number, required: number)
TransactionErrorFactory.createOutOfStockError()
TransactionErrorFactory.createAlreadyPurchasedError()
TransactionErrorFactory.createListingNotFoundError(listingId?: string)
```

### Error Handling Flow

```typescript
try {
  const result = await MarketplaceTransactionCoordinator.executePurchase(...);
} catch (error) {
  if (error instanceof BadRequestError) {
    // Validation error - user input issue
  } else if (error instanceof NotFoundError) {
    // Resource not found
  } else if (error instanceof InternalServerError) {
    // System error - log and handle
  }
}
```

### Compensation on Failure

When a step fails:
1. All executed steps are compensated in reverse order
2. Compensation results are tracked
3. Error is thrown with compensation context
4. Database transaction is rolled back

---

## API Reference

### MarketplaceTransactionCoordinator

#### `executePurchase(listingId, buyerId, idempotencyKey?)`

Main entry point for purchase transactions.

**Parameters:**
- `listingId: string` - The listing ID to purchase
- `buyerId: string` - The buyer's user ID
- `idempotencyKey?: string` - Optional idempotency key for safe retries

**Returns:** `Promise<PurchaseTransactionResult>`

**Example:**
```typescript
const result = await MarketplaceTransactionCoordinator.executePurchase(
  'listing-123',
  'user-456',
  'idempotency-key-789'
);
```

#### `validatePurchase(client, listingId, buyerId)`

Validate purchase eligibility before execution.

**Parameters:**
- `client: PoolClient` - Database client
- `listingId: string` - The listing ID
- `buyerId: string` - The buyer's user ID

**Returns:** `Promise<PurchaseValidationResult>`

**Example:**
```typescript
const validation = await MarketplaceTransactionCoordinator.validatePurchase(
  client,
  'listing-123',
  'user-456'
);

if (!validation.isValid) {
  console.error(validation.errors);
}
```

#### `checkIdempotency(client, listingId, buyerId, idempotencyKey)`

Check for existing purchase with idempotency key.

**Parameters:**
- `client: PoolClient` - Database client
- `listingId: string` - The listing ID
- `buyerId: string` - The buyer's user ID
- `idempotencyKey: string` - The idempotency key

**Returns:** `Promise<PurchaseTransactionResult | null>`

**Example:**
```typescript
const existingResult = await MarketplaceTransactionCoordinator.checkIdempotency(
  client,
  'listing-123',
  'user-456',
  'idempotency-key-789'
);

if (existingResult) {
  return existingResult; // Purchase already completed
}
```

### TransactionStateManager

#### `createBuilder(client)`

Create a new state builder.

**Parameters:**
- `client: PoolClient` - Database client

**Returns:** `TransactionStateBuilder`

#### `loadWallets(client, buyerId, sellerId)`

Load wallets for buyer and seller.

**Parameters:**
- `client: PoolClient` - Database client
- `buyerId: string` - Buyer's user ID
- `sellerId: string` - Seller's user ID

**Returns:** `Promise<{ buyerWallet: CreditWallet; sellerWallet: CreditWallet }>`

#### `loadTransactions(client, buyerTransactionId, sellerTransactionId)`

Load transaction records by IDs.

**Parameters:**
- `client: PoolClient` - Database client
- `buyerTransactionId: string` - Buyer transaction ID
- `sellerTransactionId: string` - Seller transaction ID

**Returns:** `Promise<{ buyerTransaction: CreditTransaction; sellerTransaction: CreditTransaction }>`

#### `extractResult(state)`

Extract result from complete transaction state.

**Parameters:**
- `state: TransactionState` - Complete transaction state

**Returns:** `PurchaseTransactionResult`

#### `validateState(state, requireComplete?)`

Validate state completeness and consistency.

**Parameters:**
- `state: TransactionState` - Transaction state to validate
- `requireComplete?: boolean` - Whether to require complete state

**Returns:** `{ isValid: boolean; errors: string[] }`

### SagaOrchestrator

#### `execute()`

Execute the saga with all steps.

**Returns:** `Promise<SagaExecutionResult>`

**Example:**
```typescript
const saga = SagaBuilder.create()
  .addStep(processCreditsStep)
  .addStep(recordPurchaseStep)
  .addStep(updateStockStep)
  .addStep(createOwnershipTokenStep)
  .build(initialState);

const result = await saga.execute();

if (result.status === SagaStatus.COMPLETED) {
  // Success
} else {
  // Failure - compensation executed
  throw result.error;
}
```

---

## Usage Examples

### Basic Purchase

```typescript
import { MarketplaceTransactionCoordinator } from '@/domains/marketplace';

// Simple purchase
const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId
);

console.log('Purchase completed:', result.purchase.id);
console.log('Buyer balance:', result.buyerWallet.balance);
```

### Purchase with Idempotency

```typescript
import { MarketplaceTransactionCoordinator } from '@/domains/marketplace';

// Purchase with idempotency key for safe retries
const idempotencyKey = `purchase-${listingId}-${buyerId}-${Date.now()}`;

const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);

// Retry with same key - returns existing result
const retryResult = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
); // Returns same result, no duplicate purchase
```

### Using Transaction Builder

```typescript
import { TransactionBuilder } from '@/domains/marketplace';

// Fluent API for purchase
const result = await TransactionBuilder
  .create()
  .forPurchase(listingId, buyerId)
  .withIdempotency(idempotencyKey)
  .execute();
```

### Custom Saga Execution

```typescript
import { 
  SagaBuilder, 
  SagaStatus,
  TransactionStateManager,
  getPurchaseTransactionSteps 
} from '@/domains/marketplace';

// Build initial state
const initialState = TransactionStateManager.createBuilder(client)
  .withListing(listing)
  .withBuyer(buyerId)
  .withWallets(buyerWallet, sellerWallet)
  .build();

// Create and execute saga
const saga = SagaBuilder.create()
  .addStep(...getPurchaseTransactionSteps())
  .build(initialState);

const result = await saga.execute();

if (result.status === SagaStatus.COMPLETED) {
  // Extract results
  const purchase = result.results.get('recordPurchase');
  const credits = result.results.get('processCredits');
} else {
  // Handle failure
  console.error('Saga failed:', result.error);
  console.log('Compensation results:', result.compensationResults);
}
```

### Validation Before Purchase

```typescript
import { MarketplaceTransactionCoordinator } from '@/domains/marketplace';
import { withTransaction } from '@/domains/credits';

// Validate before executing
await withTransaction(async (client) => {
  const validation = await MarketplaceTransactionCoordinator.validatePurchase(
    client,
    listingId,
    buyerId
  );

  if (!validation.isValid) {
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }

  // Proceed with purchase
  return await MarketplaceTransactionCoordinator.processPurchaseTransaction({
    client,
    listing: validation.listing,
    buyerId,
    sellerId: validation.listing.seller_id,
    amount: validation.listing.price_credits,
  });
});
```

---

## Best Practices

### 1. Always Use Idempotency Keys

```typescript
// ✅ Good - Safe retries
const idempotencyKey = `purchase-${listingId}-${buyerId}-${timestamp}`;
await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  idempotencyKey
);

// ❌ Bad - No idempotency, risk of duplicates
await MarketplaceTransactionCoordinator.executePurchase(listingId, buyerId);
```

### 2. Handle Errors Properly

```typescript
// ✅ Good - Specific error handling
try {
  const result = await MarketplaceTransactionCoordinator.executePurchase(...);
} catch (error) {
  if (error instanceof BadRequestError) {
    // User input error - show to user
    return { error: error.message };
  } else if (error instanceof NotFoundError) {
    // Resource not found
    return { error: 'Listing not found' };
  } else {
    // System error - log and handle
    logger.error('Purchase failed', error);
    return { error: 'Purchase failed, please try again' };
  }
}

// ❌ Bad - Generic error handling
try {
  await MarketplaceTransactionCoordinator.executePurchase(...);
} catch (error) {
  console.log('Error:', error); // Not helpful
}
```

### 3. Validate Before Execution

```typescript
// ✅ Good - Validate first
const validation = await MarketplaceTransactionCoordinator.validatePurchase(
  client,
  listingId,
  buyerId
);

if (!validation.isValid) {
  return { errors: validation.errors };
}

// Then execute
await MarketplaceTransactionCoordinator.processPurchaseTransaction(...);

// ❌ Bad - No validation
await MarketplaceTransactionCoordinator.processPurchaseTransaction(...);
```

### 4. Use Transaction Builder for Fluent API

```typescript
// ✅ Good - Clean, readable
const result = await TransactionBuilder
  .create()
  .forPurchase(listingId, buyerId)
  .withIdempotency(key)
  .execute();

// ❌ Bad - Verbose
const result = await MarketplaceTransactionCoordinator.executePurchase(
  listingId,
  buyerId,
  key
);
```

### 5. Monitor Saga Execution

```typescript
// ✅ Good - Track saga execution
const saga = SagaBuilder.create()
  .addStep(...getPurchaseTransactionSteps())
  .build(initialState);

const result = await saga.execute();

// Log execution details
logger.info('Saga execution', {
  status: result.status,
  steps: result.results.size,
  compensation: result.compensationResults?.size,
});

// ❌ Bad - No monitoring
await saga.execute(); // No visibility
```

---

## Troubleshooting

### Common Issues

#### 1. "Transaction records not found"

**Cause:** Transaction IDs don't exist in database.

**Solution:**
- Verify transaction IDs are correct
- Check if transactions were created successfully
- Ensure database connection is active

#### 2. "State validation failed"

**Cause:** Transaction state is incomplete or inconsistent.

**Solution:**
- Use `TransactionStateManager.validateState()` to check state
- Ensure all required fields are set
- Verify state consistency (e.g., listing.seller_id matches sellerId)

#### 3. "Saga execution failed"

**Cause:** One of the saga steps failed.

**Solution:**
- Check `result.error` for specific error
- Review `result.compensationResults` for compensation status
- Check logs for step execution details

#### 4. "Missing required step results"

**Cause:** Step results not found in saga execution.

**Solution:**
- Verify all steps executed successfully
- Check `result.results` map for step results
- Ensure step names match expected values

#### 5. "Compensation failed"

**Cause:** Compensation step failed during rollback.

**Solution:**
- Check compensation logs
- Verify compensation logic is correct
- Database transaction will still rollback

### Debugging Tips

1. **Enable Debug Logging**
   ```typescript
   logger.setLevel('debug');
   ```

2. **Check Saga Context**
   ```typescript
   const context = saga.getContext();
   console.log('Saga context:', context);
   ```

3. **Validate State**
   ```typescript
   const validation = TransactionStateManager.validateState(state, true);
   console.log('State validation:', validation);
   ```

4. **Inspect Step Results**
   ```typescript
   result.results.forEach((value, key) => {
     console.log(`Step ${key}:`, value);
   });
   ```

---

## Related Documentation

- [Transaction Improvements V2](../TRANSACTION_IMPROVEMENTS_V2.md) - Detailed improvements
- [Cleanup Improvements](../CLEANUP_IMPROVEMENTS.md) - Code quality improvements
- [Migration Guide](./guides/migration.md) - Migrating from legacy code
- [Error Handling Guide](./guides/error-handling.md) - Error handling patterns
- [Workflows Guide](./guides/workflows.md) - Common workflow patterns

---

## Summary

The marketplace transaction system provides:

- ✅ **Industry-standard Saga pattern** for reliable transactions
- ✅ **Centralized state management** for consistency
- ✅ **Automatic compensation** on failure
- ✅ **Idempotency support** for safe retries
- ✅ **Comprehensive error handling** with clear messages
- ✅ **Type-safe implementation** with TypeScript
- ✅ **Clean, maintainable code** following best practices

For questions or issues, refer to the troubleshooting section or check the related documentation.

