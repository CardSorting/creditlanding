# Marketplace Separation Audit

## Investigation Results

After thorough investigation, the following mixing of concerns were identified and fixed:

## Issues Found and Fixed

### 1. ✅ Wallet Service Mixing
**Issue**: `walletService.ts` contained card marketplace-specific types (`CardMarketplaceListing`, `MarketplacePurchase` with both `design_set_id` and `avatar_id`)

**Fix**:
- Removed card-specific types from `walletService.ts`
- Created `CardMarketplaceWalletSummary` that extends base `WalletSummary`
- Created `getCardMarketplaceWalletSummary()` function for card marketplace
- Base `WalletSummary` now only contains `balance` and `transactions`
- Card marketplace-specific data (`myListings`, `purchases`) moved to `CardMarketplaceWalletSummary`

### 2. ✅ Component Organization
**Issue**: 
- `StatusMessage` was in `components/marketplace/` but used by avatar marketplace
- `ListingSkeleton` was in root but used by both marketplaces
- `ListingCard` was in root but is card-specific

**Fix**:
- Moved `StatusMessage` to `components/common/StatusMessage.tsx` (shared)
- Moved `ListingSkeleton` to `components/common/ListingSkeleton.tsx` (shared)
- Moved `ListingCard` to `components/marketplace/CardListingCard.tsx` (card-specific)
- Updated all imports across the codebase

### 3. ✅ Purchase Type Mixing
**Issue**: `MarketplacePurchase` interface had both `design_set_id` and `avatar_id` fields, mixing concerns

**Fix**:
- Created `CardMarketplacePurchase` with only `design_set_id`
- Removed purchase types from shared `walletService.ts`
- Avatar marketplace should have its own `AvatarMarketplacePurchase` type

### 4. ✅ Wallet Summary Type Mixing
**Issue**: `WalletSummary` included `myListings: CardMarketplaceListing[]` which is card-specific

**Fix**:
- Base `WalletSummary` now only has `balance` and `transactions`
- Created `CardMarketplaceWalletSummary` extending `WalletSummary` with card-specific fields
- Updated all card marketplace components to use `CardMarketplaceWalletSummary`

## Current Separation Status

### ✅ Fully Separated

#### Services
- `cardMarketplace.ts` - Card marketplace only
- `avatarMarketplace.ts` - Avatar marketplace only
- `walletService.ts` - Shared (only balance/transactions)

#### Hooks
- `useCardMarketplaceData` - Card marketplace only
- `useCardMarketplaceFilters` - Card marketplace only
- `useCreateCardListing` - Card marketplace only
- `usePurchaseCardListing` - Card marketplace only
- `useAvatarMarketplaceData` - Avatar marketplace only

#### Components
- `components/marketplace/` - Card marketplace components
- `components/avatarmarketplace/` - Avatar marketplace components
- `components/common/` - Shared components (StatusMessage, ListingSkeleton)

#### Utilities
- `utils/cardMarketplace*.ts` - Card marketplace utilities
- Avatar marketplace utilities (can be created if needed)

### ✅ Shared (Intentionally)

#### Wallet/Credits
- `walletService.ts` - Shared credit system
- `WalletSummary` (base) - Only balance and transactions
- `CreditTransaction` - Shared transaction type

#### Common Components
- `StatusMessage` - Generic status display
- `ListingSkeleton` - Generic loading skeleton

## Remaining Considerations

### Backend API
The backend wallet endpoint (`/api/v1/marketplace/seller/wallet`) currently returns card marketplace listings. This is acceptable since:
1. It's in the card marketplace domain (`/api/v1/marketplace/`)
2. Avatar marketplace should use its own endpoints (`/api/v1/gemini/avatars/marketplace/`)

### Future Improvements
1. Avatar marketplace could have its own wallet summary endpoint if needed
2. Consider creating `AvatarMarketplacePurchase` type
3. Avatar marketplace could create its own search utilities if needed

## Verification Checklist

- [x] No card marketplace imports in avatar marketplace code
- [x] No avatar marketplace imports in card marketplace code
- [x] Shared components in `components/common/`
- [x] Card-specific components in `components/marketplace/`
- [x] Avatar-specific components in `components/avatarmarketplace/`
- [x] Wallet service only contains shared types
- [x] Card marketplace has its own wallet summary type
- [x] Purchase types are separated
- [x] All imports updated correctly

## Conclusion

The marketplaces are now fully separated with clear boundaries:
- **Card Marketplace**: Complete separation with its own services, hooks, components, and utilities
- **Avatar Marketplace**: Complete separation with its own services, hooks, and components
- **Shared**: Only wallet/credits system and generic UI components

No mixing of concerns remains.

