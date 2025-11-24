/**
 * Avatar Marketplace Data Hook
 * 
 * Manages data fetching and state for avatar marketplace using centralized store.
 * Uses saga pattern for reliable operations.
 * 
 * Industry Best Practices:
 * - Single source of truth (centralized store)
 * - Saga pattern for operations
 * - Automatic store subscription
 * - Consistent error handling
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  subscribeToAvatarMarketplaceStore,
  getAvatarMarketplaceStoreState,
  loadListingsWithDataAction,
  loadCreatorsAction,
  loadMarketDataAction,
  type AvatarMarketplaceFilters,
  type AvatarMarketplaceStoreState,
} from '../services/avatarMarketplace/index';
import { getMyAvatars, type AvatarRequest } from '../services/avatarforge/avatarApiService';
import { useWallet } from '../contexts/WalletContext';
import type { WalletSummary } from '../services/wallet/types';

export interface UseAvatarMarketplaceDataReturn {
  listings: AvatarMarketplaceStoreState['listings'];
  topCreators: AvatarMarketplaceStoreState['topCreators'];
  myAvatars: AvatarRequest[];
  marketStats: AvatarMarketplaceStoreState['marketStats'];
  marketInsights: AvatarMarketplaceStoreState['marketInsights'];
  wallet: WalletSummary | null;
  floorPrice: AvatarMarketplaceStoreState['floorPrice'];
  loading: boolean;
  loadingListings: boolean;
  loadingCreators: boolean;
  loadingMarketData: boolean;
  error: string | null;
  refreshListings: () => Promise<void>;
  refreshCreators: () => Promise<void>;
  refreshMarketData: () => Promise<void>;
  refreshWallet: () => Promise<void>;
}

export function useAvatarMarketplaceData(
  filters: AvatarMarketplaceFilters = {}
): UseAvatarMarketplaceDataReturn {
  // Use centralized wallet context
  const { wallet, refreshWallet } = useWallet();
  
  // Subscribe to centralized store
  const [storeState, setStoreState] = useState<AvatarMarketplaceStoreState>(() => 
    getAvatarMarketplaceStoreState()
  );
  const [myAvatars, setMyAvatars] = useState<AvatarRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Subscribe to store changes
  useEffect(() => {
    const unsubscribe = subscribeToAvatarMarketplaceStore((state: AvatarMarketplaceStoreState) => {
      setStoreState(state);
      // Update error from store
      if (state.error) {
        setError(state.error.message);
      } else {
        setError(null);
      }
    });

    return unsubscribe;
  }, []);

  // Load listings using saga pattern
  const loadListings = useCallback(async () => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setError(null);
      const result = await loadListingsWithDataAction({ filters });
      
      if (abortController.signal.aborted) return;

      if (!result.success && result.error) {
        setError(result.error.message);
      }
    } catch (err: any) {
      if (abortController.signal.aborted) return;
      setError(err?.message || 'Unable to load avatar listings');
    }
  }, [filters]);

  // Load creators using saga pattern
  const loadCreators = useCallback(async () => {
    try {
      const result = await loadCreatorsAction({ limit: 10 });
      if (!result.success && result.error) {
        setError(result.error.message);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load top creators');
    }
  }, []);

  // Load market data using saga pattern
  const loadMarketData = useCallback(async () => {
    try {
      const result = await loadMarketDataAction({});
      if (!result.success && result.error) {
        setError(result.error.message);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load market data');
    }
  }, []);

  // Load user avatars (still using direct API call, can be migrated later)
  const loadMyAvatars = useCallback(async () => {
    try {
      const result = await getMyAvatars({ status: 'completed', limit: 100 });
      setMyAvatars(result.avatars);
    } catch (err: any) {
      // Don't set error for my avatars, it's optional
      console.error('Failed to load my avatars:', err);
    }
  }, []);

  // Initial load
  const loadInitialData = useCallback(async () => {
    try {
      setError(null);
      await Promise.all([
        loadListings(),
        loadCreators(),
        loadMarketData(),
        loadMyAvatars(),
      ]);
    } catch (err: any) {
      setError(err?.message || 'Unable to load marketplace data');
    }
  }, [loadListings, loadCreators, loadMarketData, loadMyAvatars]);

  // Load initial data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  // Reload listings when filters change
  useEffect(() => {
    if (!storeState.loading) {
      loadListings();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [filters, loadListings, storeState.loading]);

  return {
    listings: storeState.listings,
    topCreators: storeState.topCreators,
    myAvatars,
    marketStats: storeState.marketStats,
    marketInsights: storeState.marketInsights,
    wallet,
    floorPrice: storeState.floorPrice,
    loading: storeState.loading,
    loadingListings: storeState.loadingListings,
    loadingCreators: storeState.loadingCreators,
    loadingMarketData: storeState.loadingMarketData,
    error,
    refreshListings: loadListings,
    refreshCreators: loadCreators,
    refreshMarketData: loadMarketData,
    refreshWallet, // Use centralized wallet refresh
  };
}
