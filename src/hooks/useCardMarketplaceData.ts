import { useEffect, useState, useRef, useCallback } from 'react';
import {
  fetchMarketplaceListings,
  getCardMarketplaceWalletSummary,
  CardMarketplaceListing,
  CardMarketplaceWalletSummary,
  fetchPopularTags,
  Tag,
} from '../services/cardMarketplace';
import { DesignSet, getMyDesigns } from '../services/userDesigns';
import { cardMarketplaceSearchCache } from '../utils/cardMarketplaceSearchCache';
import { validateSearchQuery } from '../utils/cardMarketplaceSearchValidation';
import { trackCardMarketplaceSearchQuery } from '../utils/cardMarketplaceSearchAnalytics';
import { claimCreditsAction, refreshWalletAction } from '../services/wallet/actions';
import { useWallet } from '../contexts/WalletContext';

export interface CardMarketplaceFilters {
  search: string;
  selectedTags: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder: 'asc' | 'desc';
}

// Legacy export for backward compatibility
export type MarketplaceFilters = CardMarketplaceFilters;

export interface SearchMetadata {
  totalResults?: number;
  searchTime?: number;
  cached?: boolean;
}

export interface UseCardMarketplaceDataReturn {
  listings: CardMarketplaceListing[];
  wallet: CardMarketplaceWalletSummary | null;
  designSets: DesignSet[];
  popularTags: Tag[];
  loading: boolean;
  loadingListings: boolean;
  error: string | null;
  searchMetadata: SearchMetadata | null;
  refreshListings: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
}

// Legacy export for backward compatibility
export type UseMarketplaceDataReturn = UseCardMarketplaceDataReturn;

export function useCardMarketplaceData(filters: CardMarketplaceFilters): UseCardMarketplaceDataReturn {
  // Use centralized wallet context for wallet state
  const { refreshWallet: refreshWalletContext } = useWallet();
  
  const [listings, setListings] = useState<CardMarketplaceListing[]>([]);
  const [wallet, setWallet] = useState<CardMarketplaceWalletSummary | null>(null);
  const [designSets, setDesignSets] = useState<DesignSet[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchMetadata, setSearchMetadata] = useState<SearchMetadata | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const retryCountRef = useRef(0);

  const loadInitialData = async () => {
    try {
      setError(null);
      // Fetch marketplace-specific data (listings and marketplace wallet summary)
      // Note: Balance and transactions are available via WalletContext in components
      const [walletData, listingData, myDesigns, popularTagsData] = await Promise.all([
        getCardMarketplaceWalletSummary(),
        fetchMarketplaceListings(),
        getMyDesigns(),
        fetchPopularTags(20),
      ]);

      setWallet(walletData);
      setListings(listingData);
      setDesignSets(myDesigns.sets || []);
      setPopularTags(popularTagsData);
    } catch (err: any) {
      setError(err?.message || 'Unable to load marketplace');
    } finally {
      setLoading(false);
    }
  };

  const loadListings = useCallback(async (retryAttempt = 0) => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setLoadingListings(true);
      setError(null);
      retryCountRef.current = retryAttempt;

      // Validate search query
      if (filters.search) {
        const validation = validateSearchQuery(filters.search);
        if (!validation.isValid) {
          setError(validation.errors.join(', '));
          setLoadingListings(false);
          return;
        }
      }

      // Build cache key
      const cacheParams = {
        search: filters.search || '',
        tags: filters.selectedTags.join(','),
        minPrice: filters.minPrice || '',
        maxPrice: filters.maxPrice || '',
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };

      // Check cache first
      const cachedResult = cardMarketplaceSearchCache.get(cacheParams);
      if (cachedResult && !abortController.signal.aborted) {
        setListings(cachedResult);
        setSearchMetadata({ cached: true });
        setLoadingListings(false);
        return;
      }

      // Clear expired cache entries periodically
      if (Math.random() < 0.1) {
        cardMarketplaceSearchCache.clearExpired();
      }

      // Fetch from API
      const startTime = performance.now();
      const listingData = await fetchMarketplaceListings({
        search: filters.search || undefined,
        tags: filters.selectedTags.length > 0 ? filters.selectedTags : undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });

      if (abortController.signal.aborted) {
        return;
      }

      const searchTime = performance.now() - startTime;

      // Cache the result
      cardMarketplaceSearchCache.set(cacheParams, listingData);

      // Track search analytics
      if (filters.search) {
        trackCardMarketplaceSearchQuery(filters.search, listingData.length, Math.round(searchTime));
      }

      setListings(listingData);
      setSearchMetadata({
        totalResults: listingData.length,
        searchTime: Math.round(searchTime),
        cached: false,
      });
    } catch (err: any) {
      if (abortController.signal.aborted) {
        return;
      }

      // Retry logic for network errors
      if (retryAttempt < 2 && (err?.message?.includes('network') || err?.message?.includes('fetch'))) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryAttempt + 1)));
        return loadListings(retryAttempt + 1);
      }

      setError(err?.message || 'Unable to load listings');
      setSearchMetadata(null);
    } finally {
      if (!abortController.signal.aborted) {
        setLoadingListings(false);
      }
    }
  }, [filters]);

  const refreshWallet = useCallback(async () => {
    try {
      setError(null);
      // Refresh centralized wallet store
      await refreshWalletContext();
      // Also refresh marketplace-specific wallet data (listings, purchases)
      const walletData = await getCardMarketplaceWalletSummary();
      setWallet(walletData);
    } catch (err: any) {
      setError(err?.message || 'Unable to refresh wallet');
    }
  }, [refreshWalletContext]);

  const claimCredits = useCallback(async () => {
    try {
      setError(null);
      // Use modern wallet action for claiming credits
      const result = await claimCreditsAction({ throwOnError: false });
      
      if (!result.success && result.error) {
        throw result.error;
      }
      
      // Refresh both centralized wallet and marketplace-specific wallet
      await refreshWallet();
    } catch (err: any) {
      setError(err?.message || 'Unable to claim credits');
      throw err;
    }
  }, [refreshWallet]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!loading) {
      loadListings();
    }

    // Cleanup: cancel request on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [filters, loadListings]);

  return {
    listings,
    wallet,
    designSets,
    popularTags,
    loading,
    loadingListings,
    error,
    searchMetadata,
    refreshListings: () => loadListings(0),
    refreshWallet,
    claimCredits,
  };
}

// Legacy export for backward compatibility
export const useMarketplaceData = useCardMarketplaceData;

