/**
 * Avatar Marketplace Data Hook
 * 
 * Manages data fetching and state for avatar marketplace.
 * Separate from card marketplace hooks.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getAvatarListings,
  getTopCreators,
  getMarketStats,
  getMarketInsights,
  getFloorPrice,
  type AvatarListing,
  type CreatorStats,
  type MarketStats,
  type MarketInsights,
} from '../services/avatarMarketplace';
import { getMyAvatars, type AvatarRequest } from '../services/avatarforge/avatarApiService';
import { useWallet } from '../contexts/WalletContext';
import type { WalletSummary } from '../services/wallet/types';

export interface AvatarMarketplaceFilters {
  status?: 'active' | 'paused' | 'sold' | 'cancelled' | 'all';
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'price' | 'created' | 'sales' | 'trending' | 'volume';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  attributionType?: string[];
  originalCreatorOnly?: boolean;
}

export interface UseAvatarMarketplaceDataReturn {
  listings: AvatarListing[];
  topCreators: CreatorStats[];
  myAvatars: AvatarRequest[];
  marketStats: MarketStats | null;
  marketInsights: MarketInsights | null;
  wallet: WalletSummary | null;
  floorPrice: number | undefined;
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
  
  const [listings, setListings] = useState<AvatarListing[]>([]);
  const [topCreators, setTopCreators] = useState<CreatorStats[]>([]);
  const [myAvatars, setMyAvatars] = useState<AvatarRequest[]>([]);
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);
  const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
  const [floorPrice, setFloorPrice] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingCreators, setLoadingCreators] = useState(false);
  const [loadingMarketData, setLoadingMarketData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadListings = useCallback(async () => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setLoadingListings(true);
      setError(null);

      const response = await getAvatarListings(filters);
      if (abortController.signal.aborted) return;

      setListings(response.listings);
    } catch (err: any) {
      if (abortController.signal.aborted) return;
      setError(err?.message || 'Unable to load avatar listings');
    } finally {
      if (!abortController.signal.aborted) {
        setLoadingListings(false);
      }
    }
  }, [filters]);

  const loadCreators = useCallback(async () => {
    try {
      setLoadingCreators(true);
      const creators = await getTopCreators(10);
      setTopCreators(creators);
    } catch (err: any) {
      setError(err?.message || 'Unable to load top creators');
    } finally {
      setLoadingCreators(false);
    }
  }, []);

  const loadMarketData = useCallback(async () => {
    try {
      setLoadingMarketData(true);
      const [stats, insights, floor] = await Promise.all([
        getMarketStats(),
        getMarketInsights(),
        getFloorPrice(),
      ]);
      setMarketStats(stats);
      setMarketInsights(insights);
      setFloorPrice(floor);
    } catch (err: any) {
      setError(err?.message || 'Unable to load market data');
    } finally {
      setLoadingMarketData(false);
    }
  }, []);

  const loadMyAvatars = useCallback(async () => {
    try {
      const avatars = await getMyAvatars();
      setMyAvatars(avatars);
    } catch (err: any) {
      // Don't set error for my avatars, it's optional
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([
        loadListings(),
        loadCreators(),
        loadMarketData(),
        loadMyAvatars(),
      ]);
    } catch (err: any) {
      setError(err?.message || 'Unable to load marketplace data');
    } finally {
      setLoading(false);
    }
  }, [loadListings, loadCreators, loadMarketData, loadMyAvatars]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!loading) {
      loadListings();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [filters, loadListings, loading]);

  return {
    listings,
    topCreators,
    myAvatars,
    marketStats,
    marketInsights,
    wallet,
    floorPrice,
    loading,
    loadingListings,
    loadingCreators,
    loadingMarketData,
    error,
    refreshListings: loadListings,
    refreshCreators: loadCreators,
    refreshMarketData: loadMarketData,
    refreshWallet, // Use centralized wallet refresh
  };
}

