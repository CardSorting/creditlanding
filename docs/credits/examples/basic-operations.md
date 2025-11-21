# Basic Operations Examples

Basic credit operation examples.

## Get Balance

```typescript
import { CreditOperations } from '../../domains/credits';

const balance = await CreditOperations.getBalance(userId);
console.log(`User has ${balance} credits`);
```

## Claim Daily Credits

```typescript
import { CreditOperations } from '../../domains/credits';

try {
  const wallet = await CreditOperations.claimDailyCredits(userId);
  console.log(`New balance: ${wallet.balance}`);
} catch (error) {
  if (error.message.includes('cooldown')) {
    console.log('Please wait 24 hours between claims');
  } else if (error.message.includes('weekly cap')) {
    console.log('Weekly limit reached');
  }
}
```

## Process Purchase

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
console.log(`Transaction IDs: ${result.buyerTransactionId}, ${result.sellerTransactionId}`);
```

## Process Refund

```typescript
import { CreditOperations } from '../../domains/credits';

const result = await CreditOperations.processRefund({
  fromUserId: 'seller456',
  toUserId: 'user123',
  amount: 100,
  listingId: 'listing789',
  originalTransactionId: 'tx-123',
  description: 'Refund for defective product',
});
```

## Process Transfer

```typescript
import { CreditOperations } from '../../domains/credits';

const result = await CreditOperations.processTransfer({
  fromUserId: 'user123',
  toUserId: 'user456',
  amount: 50,
  description: 'Gift credits',
});
```

## Grant Credits

```typescript
import { CreditOperations } from '../../domains/credits';

const wallet = await CreditOperations.grantCredits(
  'user123',
  500,
  'Admin bonus credits'
);
```

## Get Wallet Summary

```typescript
import { CreditOperations } from '../../domains/credits';

const summary = await CreditOperations.getWalletSummary(userId, {
  transactionLimit: 25,
  includePurchases: true,
});

console.log(`Balance: ${summary.balance}`);
console.log(`Transactions: ${summary.transactions.length}`);
console.log(`Purchases: ${summary.purchases?.length || 0}`);
```

## Get Transactions

```typescript
import { CreditOperations, TRANSACTION_TYPE } from '../../domains/credits';

const transactions = await CreditOperations.getTransactions(userId, {
  limit: 50,
  type: TRANSACTION_TYPE.CREDIT_GRANT,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31'),
});
```

## See Also

- [Advanced Operations](./advanced-operations.md) - Advanced examples
- [Usage Guides](../usage-guides/README.md) - Usage patterns

