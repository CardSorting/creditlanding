# System Separation: Marketplace vs Drops

## Overview

The marketplace and drops/NFT systems have been completely separated to prevent collisions and confusion while maintaining both systems independently.

## Architecture

### Backend Separation

#### Marketplace Domain (`server/src/domains/marketplace/`)
- **Purpose**: Regular marketplace listings (buy/sell anytime)
- **Routes**: `/api/v1/marketplace/*`
- **Services**: `listingService`, `purchaseService`, `walletService`, etc.
- **Controllers**: `ListingController`, `SellerController`, `TagController`
- **No Drop Logic**: Marketplace does not handle drop-specific logic

#### Drops Domain (`server/src/domains/drops/`)
- **Purpose**: NFT-style limited drops (scheduled releases)
- **Routes**: `/api/v1/drops/*` (separate from marketplace)
- **Services**: `dropService`, `dropScheduler`
- **Controllers**: `DropController`
- **Independent**: Drops domain manages its own lifecycle

### Frontend Separation

#### Marketplace Pages (`src/pages/Marketplace.tsx`)
- **Purpose**: Regular marketplace browsing and listing creation
- **Routes**: `/marketplace`
- **Services**: `src/services/marketplace.ts`
- **Components**: `CreateListingForm`, `MarketplaceListings`, etc.
- **No Drop Creation**: Drop creation removed, link to `/drops/create` instead

#### Drops Pages
- **`src/pages/Drops.tsx`**: Browse all drops (live/upcoming)
- **`src/pages/DropsCreate.tsx`**: Create new drops (dedicated page)
- **`src/pages/SellerDrops.tsx`**: Seller's drop collection page
- **Routes**: `/drops`, `/drops/create`, `/drops/seller/:sellerId`
- **Services**: `src/services/drops.ts` (separate from marketplace)
- **Components**: `DropCreationWizard`, `DropCard`, `DropHeroCard`

### API Endpoints

#### Marketplace Endpoints (`/api/v1/marketplace/*`)
```
GET  /api/v1/marketplace/listings          - Get marketplace listings
POST /api/v1/marketplace/listings          - Create marketplace listing
POST /api/v1/marketplace/listings/:id/purchase - Purchase listing
GET  /api/v1/marketplace/seller/wallet     - Get seller wallet
GET  /api/v1/marketplace/seller/listings   - Get seller's listings
GET  /api/v1/marketplace/tags              - Get tags
```

#### Drops Endpoints (`/api/v1/drops/*`)
```
GET  /api/v1/drops/upcoming               - Get upcoming drops
GET  /api/v1/drops/live                    - Get live drops
GET  /api/v1/drops/seller/:sellerId       - Get seller's unique drops
POST /api/v1/drops/update-statuses        - Update drop statuses (admin)
```

**Note**: Drop creation still uses `/api/v1/marketplace/listings` with `isDrop: true` flag to maintain data consistency, but all drop queries use `/api/v1/drops/*` endpoints.

### Data Model

Both systems share the same `marketplace_listings` table but are managed separately:

- **Marketplace Listings**: `is_drop = false` or `null`
- **Drops**: `is_drop = true` with drop-specific fields populated

This shared table approach:
- Maintains data consistency
- Allows unified purchase flow
- Keeps systems logically separate

### Service Separation

#### `src/services/marketplace.ts`
- `fetchMarketplaceListings()` - Regular listings only
- `createMarketplaceListing()` - Regular listing creation
- `purchaseMarketplaceListing()` - Purchase (works for both)
- `getWalletSummary()` - Wallet operations
- **No drop functions** - Removed, use drops service instead

#### `src/services/drops.ts`
- `fetchUpcomingDrops()` - Uses `/api/v1/drops/upcoming`
- `fetchLiveDrops()` - Uses `/api/v1/drops/live`
- `fetchSellerDrops()` - Uses `/api/v1/drops/seller/:sellerId`
- `createDrop()` - Creates drop via marketplace endpoint with `isDrop: true`
- `updateDropStatuses()` - Admin function

### Component Separation

#### Marketplace Components (`src/components/marketplace/`)
- `CreateListingForm` - Regular listing creation only
- `MarketplaceListings` - Browse marketplace listings
- `MarketplaceFilters` - Filter marketplace listings
- **No drop components** - Drops have separate components

#### Drop Components (`src/components/drops/`)
- `DropCreationWizard` - Step-by-step drop creation
- `DropCard` - Display individual drop
- `DropHeroCard` - Featured drop display
- `DropCountdown` - Countdown timer
- `SellerDropPromo` - Seller promotion component

### Navigation

#### Marketplace Navigation
- `/marketplace` - Browse and create regular listings
- Link to `/drops/create` for drop creation (separate system)

#### Drops Navigation
- `/drops` - Browse all drops
- `/drops/create` - Create new drop
- `/drops/seller/:sellerId` - View seller's drops

### Benefits of Separation

1. **No Collisions**: Marketplace and drops don't interfere with each other
2. **Clear Boundaries**: Developers know which system handles what
3. **Independent Development**: Can evolve drops without affecting marketplace
4. **Better UX**: Users understand the distinction between regular listings and drops
5. **Maintainability**: Easier to maintain and debug separate systems
6. **Scalability**: Can scale drops and marketplace independently

### Migration Notes

- Old marketplace drop endpoints (`/api/v1/marketplace/drops/*`) are deprecated but still work for backward compatibility
- Frontend now uses `/api/v1/drops/*` endpoints exclusively
- Drop creation moved from Marketplace page to dedicated `/drops/create` page
- All drop-related code uses `DropListing` type instead of `MarketplaceListing`

### Future Enhancements

With systems separated, we can now:
- Add drop-specific features without affecting marketplace
- Create drop analytics separate from marketplace analytics
- Implement drop collections independently
- Add drop verification badges
- Build drop-specific search and filtering

