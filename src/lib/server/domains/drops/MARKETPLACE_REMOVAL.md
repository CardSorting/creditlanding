# Marketplace Feature Removal

## Overview

The secondary marketplace features have been removed from the drop system to eliminate duplication and focus solely on drop ownership and provenance tracking.

## Removed Features

### Secondary Marketplace Service
- **File**: `services/dropSecondaryMarketService.ts` - **DELETED**
- **Functionality**: 
  - Listing owned tokens for sale
  - Purchasing listed tokens
  - Canceling listings
  - Getting active listings
  - Floor price calculation

### Removed Routes
- `POST /api/v1/drops/collection/:tokenId/list` - List token for sale
- `GET /api/v1/drops/listings` - Get active listings
- `POST /api/v1/drops/listings/:listingId/purchase` - Purchase listing
- `DELETE /api/v1/drops/listings/:listingId` - Cancel listing
- `GET /api/v1/drops/:listingId/floor-price` - Get floor price

### Removed Dependencies
- `WalletService` from marketplace (credit/wallet management)
- `CreditService` from marketplace (credit transactions)
- `PurchaseService` from marketplace (unused import)
- `ListingQueryService` from marketplace (for querying drops)

### Removed Utilities
- `processCreditTransfer()` - Now throws error directing to marketplace
- `verifyListingOwnership()` - Secondary marketplace validation
- `verifyListingIsActive()` - Secondary marketplace validation
- `verifyNotSelfPurchase()` - Secondary marketplace validation
- `getActiveListing()` - Secondary marketplace query
- `checkActiveListing()` - Secondary marketplace query
- `mapSecondaryListing()` - Secondary marketplace mapper
- `mapSecondaryListingWithOwnership()` - Secondary marketplace mapper
- Secondary marketplace query templates

### Removed Types
- `SecondaryListing` interface
- `SecondaryListingStatus` type
- `SecondaryMarketQueryOptions` interface

## What Remains

The drop system now focuses solely on:

### Core Drop Features
- ✅ Drop creation and management
- ✅ Drop status tracking (upcoming → live → ended)
- ✅ Drop scheduling and automation

### Ownership Tracking
- ✅ Ownership token creation (when drops are purchased)
- ✅ User collection management
- ✅ Token details and metadata

### Provenance & History
- ✅ Transfer history tracking
- ✅ Activity feed (mint, transfer, sale events)
- ✅ Complete provenance chain

### Analytics
- ✅ Collection analytics
- ✅ Rarity calculations
- ✅ Rarity rankings
- ✅ Collection statistics

## Rationale

1. **Eliminate Duplication**: Secondary marketplace duplicated functionality already available in the main marketplace
2. **Clear Separation**: Drops focus on ownership and provenance; marketplace handles sales
3. **Simplified Architecture**: Removed competing features and dependencies
4. **Focused Purpose**: Drop system is now purely about NFT-style ownership tracking

## Migration Notes

- Users should use the main marketplace (`/api/v1/marketplace/*`) for:
  - Listing items for sale
  - Purchasing items
  - Managing listings
  - Credit/wallet operations

- Drop system (`/api/v1/drops/*`) handles:
  - Viewing owned drops
  - Transfer history
  - Activity feeds
  - Rarity and analytics

## Database Tables

The following tables remain but are no longer actively used by the drop system:
- `drop_ownership_listings` - Secondary marketplace listings (legacy data)

Core drop tables remain active:
- `drop_ownership` - Ownership tokens
- `drop_ownership_transfers` - Transfer history
- `drop_ownership_activities` - Activity feed

