/**
 * Card Marketplace Data Hook
 * 
 * Simplified React hook using MarketplaceContext.
 * Provides reactive access to marketplace data with minimal boilerplate.
 * 
 * Industry Best Practices:
 * - Use centralized context (no manual store subscription)
 * - Minimal boilerplate
 * - Clear separation of concerns
 * - DRY principles
 */

import { useEffect, useCallback } from 'react';
import { useMarketplace } from '../contexts/MarketplaceContext';
import { useWallet } from '../contexts/WalletContext';
import type { MarketplaceFilters } from '../services/marketplace';

// ============================================
// Hook Return Type
// ============================================

export interface UseCardMarketplaceDataReturn {
  listings: ReturnType<typeof useMarketplace>['listings'];
  wallet: ReturnType<typeof useMarketplace>['wallet'];
  designSets: ReturnType<typeof useMarketplace>['designSets'];
  popularTags: ReturnType<typeof useMarketplace>['popularTags'];
  loading: boolean;
  loadingListings: boolean;
  error: string | null;
  searchMetadata: ReturnType<typeof useMarketplace>['searchMetadata'];
  refreshListings: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
}

// Legacy export for backward compatibility
export type UseMarketplaceDataReturn = UseCardMarketplaceDataReturn;

// ============================================
// Hook Implementation
// ============================================

export function useCardMarketplaceData(filters: MarketplaceFilters): UseCardMarketplaceDataReturn {
  // Use centralized marketplace context with optimized selectors
  const marketplace = useMarketplace();
  const { refreshWallet: refreshWalletContext } = useWallet();
  
  // Use optimized selectors from context (available via marketplace object)
  // const getListingById = marketplace.getListingById;
  // const getListingsByIds = marketplace.getListingsByIds;

  // Update filters when they change
  useEffect(() => {
    marketplace.updateFilters(filters);
  }, [
    filters.search,
    filters.selectedTags.join(','),
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
    filters.sortOrder,
    marketplace.updateFilters,
  ]);

  // Auto-refresh listings when filters change (but not on initial mount)
  useEffect(() => {
    // Skip initial mount to avoid double-loading
    if (marketplace.status === 'idle' && !marketplace.wallet && !marketplace.listings.length) {
      return;
    }

    marketplace.refreshListings(filters).catch((error) => {
      console.error('Failed to refresh listings:', error);
    });
  }, [
    filters.search,
    filters.selectedTags.join(','),
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
    filters.sortOrder,
    // Note: intentionally not including marketplace.refreshListings to avoid infinite loops
  ]);

  // Refresh listings wrapper
  const refreshListings = useCallback(async () => {
    await marketplace.refreshListings(filters);
  }, [marketplace.refreshListings, filters]);

  // Refresh wallet wrapper
  const refreshWallet = useCallback(async () => {
    // Refresh both wallet context and marketplace wallet
    await Promise.all([
      refreshWalletContext(),
      marketplace.refreshWallet(),
    ]);
  }, [refreshWalletContext, marketplace.refreshWallet]);

  // Claim credits wrapper
  const claimCredits = useCallback(async () => {
    // Use wallet context for claiming credits
    await refreshWalletContext();
    // Refresh marketplace wallet after claiming
    await marketplace.refreshWallet();
  }, [refreshWalletContext, marketplace.refreshWallet]);

  return {
    listings: marketplace.listings,
    wallet: marketplace.wallet,
    designSets: marketplace.designSets,
    popularTags: marketplace.popularTags,
    loading: marketplace.isLoading,
    loadingListings: marketplace.isLoadingListings,
    error: marketplace.errorMessage,
    searchMetadata: marketplace.searchMetadata,
    refreshListings,
    refreshWallet,
    claimCredits,
  };
}

// Legacy export for backward compatibility
export const useMarketplaceData = useCardMarketplaceData;
