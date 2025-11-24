# Wallet Migration Guide

## Overview

This guide documents the migration from the old wallet pattern (direct service calls with local state) to the new centralized wallet context pattern.

## Migration Status

### ✅ Completed Migrations

1. **Credits Page** (`src/pages/Credits.tsx`)
   - Migrated to use `WalletContext`
   - Uses `useWalletOperations` hook
   - Removed ~100 lines of boilerplate code

2. **Secondary Marketplace** (`src/pages/SecondaryMarketplace.tsx`)
   - Now uses `WalletContext` for balance
   - Removed direct `getWalletSummary()` calls
   - Wallet refreshes after purchases

3. **Drops Page** (`src/pages/Drops.tsx`)
   - Migrated to use `WalletContext`
   - Removed local wallet state management
   - Wallet refreshes after purchases

4. **Avatar Marketplace** (`src/pages/AvatarMarketplace.tsx`)
   - Migrated to use `WalletContext`
   - Removed `loadWalletBalance` function
   - Wallet refreshes after purchases

5. **Avatar Marketplace Data Hook** (`src/hooks/useAvatarMarketplaceData.ts`)
   - Now uses `WalletContext` instead of managing wallet state
   - Removed `loadWallet` function
   - Returns wallet from context

## Migration Pattern

### Before (Old Pattern)

```typescript
import { getWalletSummary } from '../services/walletService';

function MyComponent() {
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadWallet = async () => {
    setLoading(true);
    try {
      const walletData = await getWalletSummary();
      setWalletBalance(walletData.balance || 0);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);
  
  // ... rest of component
}
```

### After (New Pattern)

```typescript
import { useWallet } from '../contexts/WalletContext';

function MyComponent() {
  const { balance: walletBalance, refreshWallet } = useWallet();
  
  // Wallet is automatically loaded by context
  // No need for manual loading or state management!
  
  // Refresh after operations (e.g., purchases)
  const handlePurchase = async () => {
    await purchaseItem();
    await refreshWallet(); // Refresh wallet after purchase
  };
  
  // ... rest of component
}
```

## Benefits of Migration

1. **Reduced Boilerplate**: No need to manage wallet state manually
2. **Automatic Refresh**: Wallet auto-refreshes every 30 seconds
3. **Single Source of Truth**: All wallet state in one place
4. **Consistent Error Handling**: Centralized error handling via WalletContext
5. **Better Performance**: Wallet data shared across components
6. **Saga Pattern**: Complex operations use industry-standard saga pattern

## Migration Checklist

When migrating a component:

- [ ] Import `useWallet` from `../contexts/WalletContext`
- [ ] Remove local wallet state (`useState` for wallet/balance)
- [ ] Remove `getWalletSummary()` calls
- [ ] Use `balance` from `useWallet()` hook
- [ ] Call `refreshWallet()` after wallet-affecting operations
- [ ] Remove manual loading/refreshing logic
- [ ] Update error handling to use context error state (if needed)

## Files Still Using Old Pattern

### Card Marketplace Data Hook

**File**: `src/hooks/useCardMarketplaceData.ts`

**Status**: ⚠️ Partial - Uses `getCardMarketplaceWalletSummary()` which returns marketplace-specific data (includes listings)

**Reason**: This hook uses a different service that returns `CardMarketplaceWalletSummary` which includes marketplace-specific listings, not just wallet balance. The wallet balance portion could potentially come from WalletContext, but this would require refactoring to combine data sources.

**Recommendation**: Consider refactoring to:
1. Use `WalletContext` for balance
2. Fetch listings separately from marketplace service
3. Combine data in the hook

## Testing Migration

After migrating a component:

1. **Test wallet display**: Ensure balance displays correctly
2. **Test wallet refresh**: Verify wallet refreshes after purchases
3. **Test error handling**: Check error states display properly
4. **Test auto-refresh**: Verify wallet updates automatically
5. **Test loading states**: Ensure loading indicators work correctly

## Common Issues

### Issue: Wallet balance not updating

**Solution**: Ensure you call `refreshWallet()` after wallet-affecting operations (purchases, claims, etc.)

### Issue: Wallet showing stale data

**Solution**: The WalletContext auto-refreshes every 30 seconds. If you need immediate updates, call `refreshWallet()` manually.

### Issue: Component doesn't have wallet data

**Solution**: Ensure the component is wrapped in `WalletProvider` (should be in `App.tsx`)

## Future Improvements

1. **Optimistic Updates**: Update UI optimistically before API confirmation
2. **WebSocket Integration**: Real-time wallet updates via WebSocket
3. **Offline Support**: Cache wallet state for offline access
4. **Better Error Recovery**: Automatic retry with exponential backoff

## Questions?

If you encounter issues during migration, refer to:
- `docs/wallet/WALLET_IMPROVEMENTS.md` - Overview of wallet improvements
- `src/contexts/WalletContext.tsx` - Wallet context implementation
- `src/hooks/useWalletOperations.ts` - Wallet operations hook

