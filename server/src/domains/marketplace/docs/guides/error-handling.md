# Error Handling

Complete guide to error handling in the marketplace domain.

## Error Types

### BadRequestError

Invalid input or business rule violation.

**Common Cases**:
- Invalid price range
- Invalid stock limit
- Insufficient credits
- Already purchased
- Out of stock
- Cannot purchase own listing
- Daily claim cooldown active
- Weekly claim cap reached

**Example**:
```typescript
import { BadRequestError } from '../../../shared/errors';

if (priceCredits < MIN_PRICE) {
  throw new BadRequestError('Price too low');
}
```

### NotFoundError

Resource not found.

**Common Cases**:
- Listing not found
- Tag not found
- Design set not found

**Example**:
```typescript
import { NotFoundError } from '../../../shared/errors';

if (!listing) {
  throw new NotFoundError('Listing not found');
}
```

### UnauthorizedError

Authentication required.

**Common Cases**:
- User not authenticated
- Invalid token

**Example**:
```typescript
import { UnauthorizedError } from '../../../shared/errors';

if (!req.user) {
  throw new UnauthorizedError('Authentication required');
}
```

### InternalServerError

Unexpected server error.

**Common Cases**:
- Database connection failure
- Unexpected errors

**Example**:
```typescript
import { InternalServerError } from '../../../shared/errors';

if (!pool) {
  throw new InternalServerError('Database connection not available');
}
```

## Error Messages

All error messages are centralized in `constants.ts`:

```typescript
export const ERROR_MESSAGES = {
  LISTING_NOT_FOUND: 'Listing not found',
  LISTING_NOT_ACTIVE: 'Listing is not active',
  OUT_OF_STOCK: 'Listing is out of stock',
  INSUFFICIENT_CREDITS: 'Insufficient credits',
  ALREADY_PURCHASED: 'You have already purchased this listing',
  CANNOT_PURCHASE_OWN_LISTING: 'Cannot purchase your own listing',
  DAILY_CLAIM_COOLDOWN: 'Daily claim cooldown active. Please try again later.',
  WEEKLY_CLAIM_CAP_REACHED: 'Weekly claim cap reached',
  // ... more messages
};
```

## Error Handling Patterns

### Service-Level Error Handling

```typescript
import { withServiceErrorHandling } from '../utils/serviceHelpers';

const result = await withServiceErrorHandling(
  async () => {
    return await ListingService.createListing(...);
  },
  { operation: 'create listing', sellerId }
);
```

### Try-Catch Pattern

```typescript
try {
  const purchase = await PurchaseService.executePurchase(listingId, buyerId);
} catch (error) {
  if (error instanceof NotFoundError) {
    // Handle not found
    console.error('Listing does not exist');
  } else if (error instanceof BadRequestError) {
    // Handle validation error
    console.error(error.message);
  } else {
    // Handle unexpected error
    throw error;
  }
}
```

### Transaction Error Handling

```typescript
import { withTransaction } from '../utils/database';

await withTransaction(async (client) => {
  try {
    // Operations
  } catch (error) {
    // Transaction automatically rolled back
    if (error instanceof BadRequestError) {
      throw error; // Re-throw known errors
    }
    throw new InternalServerError('Operation failed');
  }
});
```

## Common Error Scenarios

### Purchase Errors

```typescript
try {
  const purchase = await PurchaseService.executePurchase(listingId, buyerId);
} catch (error) {
  if (error instanceof NotFoundError) {
    // Listing not found
  } else if (error instanceof BadRequestError) {
    // Check error message
    if (error.message === ERROR_MESSAGES.OUT_OF_STOCK) {
      // Handle out of stock
    } else if (error.message === ERROR_MESSAGES.INSUFFICIENT_CREDITS) {
      // Handle insufficient credits
    } else if (error.message === ERROR_MESSAGES.ALREADY_PURCHASED) {
      // Handle already purchased
    }
  }
}
```

### Credit Claim Errors

```typescript
try {
  const wallet = await CreditService.claimDailyCredits(client, userId);
} catch (error) {
  if (error instanceof BadRequestError) {
    if (error.message === ERROR_MESSAGES.DAILY_CLAIM_COOLDOWN) {
      // Show cooldown message
    } else if (error.message === ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED) {
      // Show weekly cap message
    }
  }
}
```

## Error Response Format

All API errors follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

## Best Practices

1. **Use centralized error messages** - Defined in `constants.ts`
2. **Throw appropriate error types** - Use specific error classes
3. **Handle errors at the right level** - Service vs Controller
4. **Log errors appropriately** - Use logger for debugging
5. **Don't expose internal errors** - Wrap unexpected errors

---

**See Also**: [API Reference](./api-reference.md) | [Services](./services.md)

