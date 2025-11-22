# Marketplace Separation of Concerns

## Overview

The marketplace system has been separated into two distinct marketplaces with clear boundaries:

1. **Card Marketplace** - For design sets/cards
2. **Avatar Marketplace** - For avatars

Both marketplaces share the same credit/wallet system but operate independently.

## Architecture

### Service Layer

#### `src/services/cardMarketplace.ts`
- Handles all card/design set marketplace operations
- Types: `CardMarketplaceListing`, `Tag`, `ListingDesignPreview`
- Functions: `fetchMarketplaceListings`, `createMarketplaceListing`, `purchaseMarketplaceListing`, `fetchTags`, `fetchPopularTags`

#### `src/services/avatarMarketplace.ts`
- Handles all avatar marketplace operations
- Types: `AvatarListing`, `CreatorStats`, `MarketStats`, `MarketInsights`
- Functions: `getAvatarListings`, `createAvatarListing`, `purchaseAvatarListing`, `getTopCreators`, `getMarketStats`, etc.

#### `src/services/walletService.ts`
- **Shared service** for wallet operations (used by both marketplaces)
- Types: `WalletSummary`, `CreditTransaction`, `MarketplacePurchase`
- Functions: `getWalletSummary`, `claimDailyCredits`

### Hooks Layer

#### Card Marketplace Hooks
- `useCardMarketplaceData` - Data fetching for card marketplace
- `useCardMarketplaceFilters` - Filter management for card marketplace
- `useCreateCardListing` - Listing creation for cards
- `usePurchaseCardListing` - Purchase operations for cards

#### Avatar Marketplace Hooks
- Avatar marketplace uses direct service calls (no dedicated hooks yet)

#### Legacy Hooks (Backward Compatibility)
- `useMarketplaceData` → re-exports `useCardMarketplaceData`
- `useMarketplaceFilters` → re-exports `useCardMarketplaceFilters`
- `useCreateListing` → re-exports `useCreateCardListing`
- `usePurchaseListing` → re-exports `usePurchaseCardListing`

### Component Layer

#### Card Marketplace Components (`src/components/marketplace/`)
- `MarketplaceHeader.tsx` - Hero section and wallet display
- `CreateListingForm.tsx` - Card listing creation form
- `MarketplaceFilters.tsx` - Search and filter UI
- `MarketplaceListings.tsx` - Listings display
- `MarketplaceSidebar.tsx` - Sidebar content
- `MarketplaceSearchSuggestions.tsx` - Search suggestions
- `StatusMessage.tsx` - Status messages
- `ListingCard.tsx` - Individual listing card

#### Avatar Marketplace Components (`src/components/avatarmarketplace/`)
- `AvatarMarketplaceCard.tsx` - Avatar listing card
- `AvatarListingForm.tsx` - Avatar listing creation form
- `AdvancedFilters.tsx` - Advanced filtering for avatars
- `CreatorHighlight.tsx` - Top creators section
- `MarketInsights.tsx` - Market analytics

### Page Layer

#### Card Marketplace Pages
- `src/pages/Marketplace.tsx` - Main card marketplace page
- `src/pages/SellerDashboard.tsx` - Seller dashboard (card listings)
- `src/pages/SecondaryMarketplace.tsx` - Secondary marketplace view

#### Avatar Marketplace Pages
- `src/pages/AvatarMarketplace.tsx` - Main avatar marketplace page

### Backend Separation

#### Card Marketplace Backend
- Domain: `server/src/domains/marketplace/`
- Routes: `/api/v1/marketplace/*`
- Tables: `marketplace_listings`, `design_set_purchases`

#### Avatar Marketplace Backend
- Domain: `server/src/domains/gemini/services/avatarMarketplaceService.ts`
- Routes: `/api/v1/gemini/avatars/marketplace/*`
- Tables: `avatar_listings`, `avatar_purchases`

#### Shared Backend
- Wallet/Credits: `server/src/domains/credits/`
- Routes: `/api/v1/marketplace/seller/wallet` (shared endpoint)

## Key Principles

### 1. Separation of Concerns
- Each marketplace has its own service, hooks, and components
- No mixing of card and avatar marketplace logic
- Clear boundaries between systems

### 2. Shared Infrastructure
- Wallet/credits system is shared (same credit balance for both)
- Common utilities (search, validation) can be shared
- Shared types where appropriate (e.g., `WalletSummary`)

### 3. Backward Compatibility
- Legacy hook names still work (re-export from new hooks)
- Legacy type names available as aliases
- Gradual migration path for existing code

## Migration Guide

### Updating Imports

**Old:**
```typescript
import { getWalletSummary, MarketplaceListing } from '../services/marketplace';
import { useMarketplaceData } from '../hooks/useMarketplaceData';
```

**New:**
```typescript
import { getWalletSummary } from '../services/walletService';
import { CardMarketplaceListing } from '../services/cardMarketplace';
import { useCardMarketplaceData } from '../hooks/useCardMarketplaceData';
```

### Type Updates

**Old:**
```typescript
MarketplaceListing → CardMarketplaceListing
MarketplaceFilters → CardMarketplaceFilters
```

**New types for avatar marketplace:**
```typescript
AvatarListing (from avatarMarketplace.ts)
```

## Benefits

1. **Clear Separation**: Card and avatar marketplaces are distinct systems
2. **Maintainability**: Changes to one marketplace don't affect the other
3. **Scalability**: Each marketplace can evolve independently
4. **Type Safety**: Clear types for each marketplace prevent mixing
5. **Code Organization**: Related code is grouped together

## Utility Layer Separation

### Card Marketplace Utilities (`src/utils/cardMarketplace*.ts`)
- `cardMarketplace.ts` - Search history, suggestions, and highlighting
- `cardMarketplaceSearchCache.ts` - Search result caching (separate from avatar)
- `cardMarketplaceSearchAnalytics.ts` - Search analytics tracking (separate from avatar)
- `cardMarketplaceSearchValidation.ts` - Search query validation

### Avatar Marketplace Utilities
- Avatar marketplace can use shared validation utilities or create its own
- Search caching and analytics are separate from card marketplace

### Shared Utilities
- `searchValidation.ts` - Generic search validation (can be shared)
- `walletService.ts` - Shared wallet operations

## Completed Improvements

1. ✅ Created dedicated avatar marketplace hook (`useAvatarMarketplaceData`)
2. ✅ Separated all card marketplace utilities
3. ✅ Separated search cache, analytics, and validation
4. ✅ Clear separation of concerns at all layers

## Future Improvements

1. Refactor `AvatarMarketplace.tsx` to use `useAvatarMarketplaceData` hook
2. Create avatar marketplace-specific search utilities if needed
3. Consider separate wallet endpoints if needed in the future

