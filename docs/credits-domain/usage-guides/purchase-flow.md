# Complete Purchase Flow

Complete example of a purchase flow using the Credits Domain.

## Overview

This guide shows a complete purchase flow from validation to completion, including error handling and notifications.

## Complete Flow

```typescript
import { 
  CreditOperations, 
  OperationValidator,
  OperationPolicies,
  createOperation 
} from '../../domains/credits';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

async function processPurchaseFlow(
  listingId: string,
  buyerId: string
) {
  // Step 1: Get listing details
  const listing = await getListing(listingId);
  
  // Step 2: Pre-flight validation
  const validation = await withTransaction(async (client) => {
    return await OperationValidator.validatePurchase(client, {
      buyerId,
      sellerId: listing.sellerId,
      amount: listing.price,
    });
  });

  if (!validation.valid) {
    return {
      success: false,
      errors: validation.errors,
      warnings: validation.warnings,
    };
  }

  // Step 3: Check policies
  const policyCheck = OperationPolicies.validateAmount('purchase', listing.price);
  if (!policyCheck.valid) {
    return { success: false, error: policyCheck.error };
  }

  const userCheck = OperationPolicies.isUserAllowed('purchase', buyerId);
  if (!userCheck.allowed) {
    return { success: false, error: userCheck.reason };
  }

  // Step 4: Process purchase with idempotency
  const idempotencyKey = generateIdempotencyKey();
  
  try {
    const result = await createOperation()
      .purchase({
        buyerId,
        sellerId: listing.sellerId,
        amount: listing.price,
        listingId: listing.id,
        listingTitle: listing.title,
      })
      .idempotent(idempotencyKey)
      .validate()
      .metadata({ 
        source: 'marketplace',
        listingId: listing.id,
      })
      .execute();

    // Step 5: Update listing stock (outside credit domain)
    await updateListingStock(listingId);

    // Step 6: Return success
    return {
      success: true,
      result: {
        buyerBalance: result.buyerWallet.balance,
        sellerBalance: result.sellerWallet.balance,
        transactionIds: {
          buyer: result.buyerTransactionId,
          seller: result.sellerTransactionId,
        },
      },
    };
  } catch (error) {
    // Step 7: Handle errors
    if (error instanceof CreditOperationError) {
      return {
        success: false,
        error: error.getFormattedMessage(),
        context: error.context,
      };
    }
    throw error;
  }
}
```

## Simplified Flow (Using High-Level Facade)

```typescript
import { CreditOperations } from '../../domains/credits';

async function simplePurchaseFlow(
  listingId: string,
  buyerId: string
) {
  const listing = await getListing(listingId);

  try {
    const result = await CreditOperations.processPurchase({
      buyerId,
      sellerId: listing.sellerId,
      amount: listing.price,
      listingId: listing.id,
      listingTitle: listing.title,
    });

    await updateListingStock(listingId);

    return {
      success: true,
      buyerBalance: result.buyerWallet.balance,
      sellerBalance: result.sellerWallet.balance,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
```

## Transaction-Aware Flow (Within Existing Transaction)

```typescript
import { PurchaseOperations } from '../../domains/credits/services/purchaseOperations';
import { withTransaction } from '../../domains/credits/utils/transactionHelpers';

async function transactionAwarePurchaseFlow(
  listingId: string,
  buyerId: string
) {
  return withTransaction(async (client) => {
    // Validate listing
    const listing = await validateListing(client, listingId);
    
    // Process purchase credits
    const creditResult = await PurchaseOperations.processPurchaseCredits(client, {
      buyerId,
      sellerId: listing.sellerId,
      amount: listing.price,
      listingId: listing.id,
      listingTitle: listing.title,
    });

    // Update stock
    await updateStock(client, listingId);

    // Record purchase
    const purchase = await recordPurchase(client, {
      listingId,
      buyerId,
      sellerId: listing.sellerId,
      creditsSpent: listing.price,
    });

    return {
      creditResult,
      purchase,
    };
  });
}
```

## See Also

- [Common Patterns](./patterns.md) - Common usage patterns
- [Error Handling](./error-handling.md) - Error handling guide
- [Best Practices](../best-practices/README.md) - Best practices

