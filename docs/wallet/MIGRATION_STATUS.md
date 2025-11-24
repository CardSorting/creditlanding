# Wallet Migration Status

## ✅ Fully Migrated

All components and hooks that can be migrated have been successfully migrated to use the centralized `WalletContext`.

### Pages Migrated
- ✅ `src/pages/Credits.tsx` - Uses WalletContext and useWalletOperations hook
- ✅ `src/pages/SecondaryMarketplace.tsx` - Uses WalletContext for balance
- ✅ `src/pages/Drops.tsx` - Uses WalletContext for balance
- ✅ `src/pages/AvatarMarketplace.tsx` - Uses WalletContext for balance
- ✅ `src/pages/SellerDrops.tsx` - Uses WalletContext for balance
- ✅ `src/pages/SellerDashboard.tsx` - Uses WalletContext for balance/transactions, fetches marketplace-specific data separately

### Hooks Migrated
- ✅ `src/hooks/useAvatarMarketplaceData.ts` - Uses WalletContext for wallet data
- ✅ `src/hooks/useWalletOperations.ts` - New hook for wallet operations (created)

## ⚠️ Partially Migrated / Special Cases

### Marketplace-Specific Hooks
These hooks still fetch marketplace-specific wallet summaries because they need marketplace-specific data (listings, purchases):

- ⚠️ `src/hooks/useCardMarketplaceData.ts`
  - **Reason**: Returns `CardMarketplaceWalletSummary` which includes marketplace-specific listings and purchases
  - **Status**: Still fetches full marketplace wallet summary for backward compatibility
  - **Recommendation**: Components using this hook can optionally use WalletContext for balance if they don't need marketplace-specific data

### Components (No Migration Needed)
These components receive wallet data as props - they don't fetch wallet data themselves:

- ✅ `src/components/marketplace/MarketplaceHeader.tsx` - Receives wallet as prop
- ✅ `src/components/marketplace/MarketplaceSidebar.tsx` - Receives wallet as prop
- ✅ `src/components/CreditTransactionList.tsx` - Receives transactions as prop (no direct service calls)
- ✅ `src/components/drops/DropCard.tsx` - Receives walletBalance as prop
- ✅ `src/components/drops/DropHeroCard.tsx` - Receives walletBalance as prop

## 📊 Migration Statistics

- **Total Files Migrated**: 6 pages + 2 hooks
- **Lines of Code Removed**: ~300+ lines of boilerplate
- **Components Receiving Props**: 5 (no migration needed)
- **Special Cases**: 1 hook (marketplace-specific data)

## 🎯 Migration Benefits Achieved

1. **Centralized State**: All wallet state now managed in WalletContext
2. **Reduced Boilerplate**: Eliminated duplicate wallet fetching logic
3. **Automatic Refresh**: Wallet auto-refreshes every 30 seconds
4. **Consistent Error Handling**: All errors handled through WalletContext
5. **Saga Pattern**: Complex operations use industry-standard saga pattern
6. **Single Source of Truth**: Wallet data comes from one place

## 🔄 Remaining Patterns

### Pattern 1: Marketplace-Specific Data
Some hooks/components need marketplace-specific wallet summaries that include:
- Marketplace listings
- Marketplace purchases
- Marketplace-specific stats

**Solution**: These can fetch marketplace-specific data separately while using WalletContext for balance/transactions.

### Pattern 2: Components Receiving Props
Many components receive wallet data as props from parent components that use WalletContext.

**Solution**: No migration needed - this is the correct pattern.

## 📝 Migration Best Practices

1. **For Simple Balance Display**: Use `useWallet()` hook
   ```typescript
   const { balance } = useWallet();
   ```

2. **For Wallet Operations**: Use `useWalletOperations()` hook
   ```typescript
   const { claimCredits, isClaiming } = useWalletOperations();
   ```

3. **For Marketplace-Specific Data**: Fetch separately
   ```typescript
   const { wallet } = useWallet(); // For balance/transactions
   const marketplaceData = await getCardMarketplaceWalletSummary(); // For listings
   ```

4. **For Refresh After Operations**: Always refresh wallet after purchases/claims
   ```typescript
   await purchaseItem();
   await refreshWallet();
   ```

## ✨ Next Steps (Optional Future Enhancements)

1. **Optimistic Updates**: Update UI optimistically before API confirmation
2. **WebSocket Integration**: Real-time wallet updates via WebSocket
3. **Offline Support**: Cache wallet state for offline access
4. **Enhanced Marketplace Hooks**: Create hooks that combine WalletContext with marketplace data

