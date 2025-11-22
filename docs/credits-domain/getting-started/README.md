# Getting Started with Credits Domain

## Overview

This guide will help you get started with the Credits Domain. You'll learn the basics of credit operations and how to use them in your code.

## Installation

The Credits Domain is already part of the server. Import it from:

```typescript
import { CreditOperations, CreditService, WalletService } from '../../domains/credits';
```

## Basic Concepts

### Credit Wallet
Every user has a credit wallet that stores their credit balance. Wallets are created automatically when first accessed.

### Credit Transactions
All credit movements are recorded as immutable transactions in the ledger. This provides a complete audit trail.

### Transaction Types
- `purchase_debit` - Credits debited for a purchase
- `sale_credit` - Credits credited from a sale
- `credit_grant` - Credits granted (daily claim, admin grant)
- `refund` - Credits refunded

## Quick Start

### 1. Get User Balance

```typescript
import { CreditOperations } from '../../domains/credits';

const balance = await CreditOperations.getBalance(userId);
console.log(`User has ${balance} credits`);
```

### 2. Process a Purchase

```typescript
import { CreditOperations } from '../../domains/credits';

const result = await CreditOperations.processPurchase({
  buyerId: 'user123',
  sellerId: 'seller456',
  amount: 100,
  listingId: 'listing789',
  listingTitle: 'Design Set',
});

console.log(`Buyer balance: ${result.buyerWallet.balance}`);
console.log(`Seller balance: ${result.sellerWallet.balance}`);
```

### 3. Claim Daily Credits

```typescript
import { CreditOperations } from '../../domains/credits';

const wallet = await CreditOperations.claimDailyCredits(userId);
console.log(`New balance: ${wallet.balance}`);
```

### 4. Get Wallet Summary

```typescript
import { CreditOperations } from '../../domains/credits';

const summary = await CreditOperations.getWalletSummary(userId, {
  transactionLimit: 25,
  includePurchases: true,
});

console.log(`Balance: ${summary.balance}`);
console.log(`Transactions: ${summary.transactions.length}`);
```

## Service Layers

### High-Level Facade (Recommended)

Use `CreditOperations` for standalone operations with automatic transaction management:

```typescript
import { CreditOperations } from '../../domains/credits';

// Automatic transaction management
const result = await CreditOperations.processPurchase({ ... });
```

### Transaction-Aware Services

Use `PurchaseOperations` when you're already in a transaction:

```typescript
import { PurchaseOperations } from '../../domains/credits/services/purchaseOperations';

// Within existing transaction
const result = await PurchaseOperations.processPurchaseCredits(client, { ... });
```

### Low-Level Services

Use `CreditService` for advanced control:

```typescript
import { CreditService } from '../../domains/credits';

// Direct control within transaction
const { wallet, transactionId } = await CreditService.adjustBalanceWithTransaction(
  client,
  userId,
  amount,
  { type: TRANSACTION_TYPE.CREDIT_GRANT, description: 'Grant' }
);
```

## Next Steps

- Read the [Architecture Guide](../architecture/README.md) to understand the system design
- Check [Usage Guides](../usage-guides/README.md) for common patterns
- Review [API Reference](../api-reference/README.md) for complete API documentation

