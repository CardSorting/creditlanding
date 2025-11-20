import { useEffect, useState } from 'react';
import {
  fetchMarketplaceListings,
  getWalletSummary,
  claimDailyCredits,
  MarketplaceListing,
  WalletSummary,
  fetchPopularTags,
  Tag,
} from '../services/marketplace';
import { DesignSet, getMyDesigns } from '../services/userDesigns';

export interface MarketplaceFilters {
  search: string;
  selectedTags: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
  sortOrder: 'asc' | 'desc';
}

export interface UseMarketplaceDataReturn {
  listings: MarketplaceListing[];
  wallet: WalletSummary | null;
  designSets: DesignSet[];
  popularTags: Tag[];
  loading: boolean;
  loadingListings: boolean;
  error: string | null;
  refreshListings: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
}

export function useMarketplaceData(filters: MarketplaceFilters): UseMarketplaceDataReturn {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [designSets, setDesignSets] = useState<DesignSet[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitialData = async () => {
    try {
      setError(null);
      const [walletData, listingData, myDesigns, popularTagsData] = await Promise.all([
        getWalletSummary(),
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

  const loadListings = async () => {
    try {
      setLoadingListings(true);
      setError(null);
      const listingData = await fetchMarketplaceListings({
        search: filters.search || undefined,
        tags: filters.selectedTags.length > 0 ? filters.selectedTags : undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });
      setListings(listingData);
    } catch (err: any) {
      setError(err?.message || 'Unable to load listings');
    } finally {
      setLoadingListings(false);
    }
  };

  const refreshWallet = async () => {
    try {
      const walletData = await getWalletSummary();
      setWallet(walletData);
    } catch (err: any) {
      setError(err?.message || 'Unable to refresh wallet');
    }
  };

  const claimCredits = async () => {
    try {
      setError(null);
      await claimDailyCredits();
      await refreshWallet();
    } catch (err: any) {
      setError(err?.message || 'Unable to claim credits');
      throw err;
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!loading) {
      loadListings();
    }
  }, [filters]);

  return {
    listings,
    wallet,
    designSets,
    popularTags,
    loading,
    loadingListings,
    error,
    refreshListings: loadListings,
    refreshWallet,
    claimCredits,
  };
}

