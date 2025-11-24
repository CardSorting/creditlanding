# Marketplace Domain Architecture

## Overview

The marketplace domain is organized around **single responsibility services** that handle specific aspects of marketplace operations. Each service is atomic and focused on one concern.

## Service Responsibilities

### Core Services

#### `ListingService`
**Purpose**: Orchestrates listing creation and management  
**Responsibilities**:
- Create listings (regular and drops)
- Coordinate validation across services
- Delegate to specialized services

**Does NOT**:
- Handle queries (delegates to `ListingQueryService`)
- Handle purchases (delegates to `PurchaseService`)
- Handle stock management (delegates to `StockService`)

#### `ListingQueryService`
**Purpose**: Handle all listing queries and search  
**Responsibilities**:
- Query listings with filters
- Pagination
- Search functionality
- Cache management

**Does NOT**:
- Create or modify listings
- Handle purchases

#### `PurchaseService`
**Purpose**: Handle purchase transactions  
**Responsibilities**:
- Validate purchase eligibility
- Process purchase transactions
- Coordinate with wallet and stock services

**Does NOT**:
- Manage listings
- Handle queries

#### `WalletService`
**Purpose**: Wallet and seller operations  
**Responsibilities**:
- Wallet management
- Wallet summary (balance, transactions, purchases, listings)
- Seller listings

**Does NOT**:
- Process transactions (delegates to `CreditService`)
- Record transactions (delegates to `TransactionService`)

#### `CreditService`
**Purpose**: Credit balance operations  
**Responsibilities**:
- Adjust credit balances
- Daily credit claims
- Credit claim validation

**Does NOT**:
- Record transactions (delegates to `TransactionService`)
- Handle wallet summaries

#### `TransactionService`
**Purpose**: Transaction history  
**Responsibilities**:
- Record credit transactions
- Retrieve transaction history

**Does NOT**:
- Adjust balances
- Handle claims

#### `StockService`
**Purpose**: Stock management  
**Responsibilities**:
- Validate stock limits
- Calculate initial stock
- Decrement stock
- Check stock status

**Does NOT**:
- Create listings
- Handle purchases

#### `ResellValidationService`
**Purpose**: Reselling eligibility validation  
**Responsibilities**:
- Validate if purchased items can be resold
- Check original seller stock status

**Does NOT**:
- Create listings
- Handle purchases

#### `TagService`
**Purpose**: Tag management  
**Responsibilities**:
- Tag CRUD operations
- Tag-listing associations
- Tag queries

**Does NOT**:
- Handle listings directly
- Handle purchases

### Legacy Services

#### `MarketplaceService`
**Purpose**: Legacy service with mixed responsibilities  
**Status**: ⚠️ **Deprecated** - Use specialized services instead

**Note**: This service contains old patterns. New code should use:
- `ListingService` for listing operations
- `WalletService` for wallet operations
- `CreditService` for credit operations
- `PurchaseService` for purchases

## Service Interaction Patterns

### Listing Creation Flow
```
ListingService.createListing()
  ├─> Validates input (validators.ts)
  ├─> Validates ownership (direct query)
  ├─> ResellValidationService.validateResellEligibility()
  ├─> StockService.validateStockLimit()
  ├─> DropService.validateDropConfig() (if drop)
  ├─> TagService.associateTagsWithListing()
  └─> ListingQueryService.invalidateCache()
```

### Purchase Flow
```
PurchaseService.executePurchase()
  ├─> PurchaseService.validatePurchase()
  │   ├─> StockService.getStockStatus()
  │   └─> DropService.validateDropPurchase() (if drop)
  ├─> WalletService.ensureWallet()
  ├─> CreditService.adjustBalanceWithTransaction()
  ├─> TransactionService.recordTransaction()
  ├─> StockService.decrementStock()
  └─> DropOwnershipService.createOwnershipToken() (if drop)
```

### Credit Claim Flow
```
CreditService.claimDailyCredits()
  ├─> CreditService.validateDailyClaimEligibility()
  ├─> CreditService.adjustBalanceWithTransaction()
  └─> TransactionService.recordTransaction()
```

## Data Flow

### Listing Data
```
MarketplaceListing (database)
  └─> MarketplaceListingWithDesigns (with designs, tags, dropInfo)
      └─> API Response
```

### Wallet Data
```
CreditWallet (database)
  └─> WalletSummary (with transactions, purchases, listings)
      └─> API Response
```

## Constants and Types

### Constants (`constants.ts`)
- Price limits
- Credit claim rules
- Pagination defaults
- Status values
- Transaction types
- Error messages
- Query fragments

### Types (`types/index.ts`)
- All marketplace-related TypeScript types
- Single source of truth for type definitions

## Utilities (`utils/`)

### `database.ts`
- Transaction handling (`withTransaction`)
- Client management (`withClient`)
- JSON parsing utilities

### `validators.ts`
- Input validation functions
- Business rule validation

### `serviceHelpers.ts`
- Error handling patterns
- Parsing utilities
- Query building helpers

### `queryBuilder.ts`
- Dynamic WHERE clause building
- Parameterized queries

### `resultMappers.ts`
- Database result transformation
- Domain model mapping

## Best Practices

1. **Use specialized services** - Don't use `MarketplaceService` for new code
2. **Delegate, don't duplicate** - Services delegate to each other
3. **Use utilities** - Leverage utilities for common patterns
4. **Validate early** - Use validators before database operations
5. **Use transactions** - Wrap multi-step operations in transactions
6. **Handle errors consistently** - Use centralized error handling

## Migration Guide

### From MarketplaceService to Specialized Services

**Old:**
```typescript
await MarketplaceService.createListing(...)
await MarketplaceService.purchaseListing(...)
await MarketplaceService.getWalletSummary(...)
```

**New:**
```typescript
await ListingService.createListing(...)
await PurchaseService.executePurchase(...)
await WalletService.getWalletSummary(...)
```

### Using Utilities

**Old:**
```typescript
const pool = neonDatabase.getPool();
const client = await pool.connect();
try {
  await client.query('BEGIN');
  // operations
  await client.query('COMMIT');
} catch {
  await client.query('ROLLBACK');
} finally {
  client.release();
}
```

**New:**
```typescript
await withTransaction(async (client) => {
  // operations
});
```

