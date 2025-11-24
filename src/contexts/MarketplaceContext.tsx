'use client';

/**
 * Marketplace Context - React Integration Layer
 * 
 * Thin React Context wrapper around centralized marketplace store.
 * Provides React hooks for marketplace state access while maintaining
 * single source of truth in the centralized store.
 * 
 * Industry Best Practices:
 * - Minimal React boilerplate
 * - Single source of truth (centralized store)
 * - Efficient re-renders with selective subscriptions
 * - Clear separation of concerns
 * - DRY principles
 * - Optimistic updates support
 */

import React, { createContext, useContext, ReactNode, useEffect, useCallback, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { 
  marketplaceStore, 
  subscribeToMarketplaceStore, 
  type MarketplaceStoreState 
} from '../services/marketplace/store';
import { 
  loadInitialDataAction,
  refreshListingsAction,
  loadWalletAction,
  createListingAction,
  purchaseListingAction,
  resetMarketplaceAction,
  selectListingById,
  selectListingsByIds,
  selectDesignSetById,
  type CreateListingRequest,
  type PurchaseListingRequest,
} from '../services/marketplace';
import type { MarketplaceFilters, CardMarketplaceListing } from '../services/marketplace';

// ============================================
// Context Types
// ============================================

interface MarketplaceContextType extends MarketplaceStoreState {
  // Computed values
  hasListings: boolean;
  listingsCount: number;
  canPurchase: (listing: CardMarketplaceListing) => boolean;
  
  // Optimized selectors
  getListingById: (listingId: string) => CardMarketplaceListing | undefined;
  getListingsByIds: (listingIds: string[]) => CardMarketplaceListing[];
  getDesignSetById: (setId: string) => import('../services/marketplace/types').DesignSet | undefined;
  
  // Operations (wrappers around actions)
  loadInitialData: () => Promise<void>;
  refreshListings: (filters?: MarketplaceFilters) => Promise<void>;
  refreshWallet: () => Promise<void>;
  createListing: (request: CreateListingRequest) => Promise<CardMarketplaceListing>;
  purchaseListing: (request: PurchaseListingRequest) => Promise<void>;
  
  // Granular listing operations
  addListing: (listing: CardMarketplaceListing) => void;
  updateListing: (listingId: string, updates: Partial<CardMarketplaceListing>) => void;
  removeListing: (listingId: string) => void;
  
  // Status flags (derived from status)
  isLoading: boolean;
  isLoadingListings: boolean;
  isCreating: boolean;
  isPurchasing: boolean;
  hasError: boolean;
  errorMessage: string | null;
  
  // Filter operations
  updateFilters: (filters: Partial<MarketplaceFilters>) => void;
  clearFilters: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

/**
 * Hook to access marketplace context
 * Must be used within MarketplaceProvider
 */
export const useMarketplace = (): MarketplaceContextType => {
  const context = useContext(MarketplaceContext);
  if (context === undefined) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};

// ============================================
// Marketplace Provider
// ============================================

interface MarketplaceProviderProps {
  children: ReactNode;
  autoRefreshInterval?: number; // in milliseconds, 0 to disable
  autoLoadOnMount?: boolean; // Auto-load initial data on mount
}

export const MarketplaceProvider: React.FC<MarketplaceProviderProps> = ({ 
  children, 
  autoRefreshInterval = 60000, // Default: 60 seconds
  autoLoadOnMount = true,
}) => {
  const { user, isAuth } = useAuth();
  const [storeState, setStoreState] = useState<MarketplaceStoreState>(() => marketplaceStore.getState());

  // Subscribe to store changes
  useEffect(() => {
    const unsubscribe = subscribeToMarketplaceStore((state) => {
      setStoreState(state);
    });
    return unsubscribe;
  }, []);

  // Reset marketplace when user logs out
  useEffect(() => {
    if (!isAuth || !user) {
      resetMarketplaceAction();
    }
  }, [isAuth, user]);

  // Auto-load initial data when user is authenticated
  useEffect(() => {
    if (autoLoadOnMount && isAuth && user && !storeState.wallet && storeState.status === 'idle') {
      loadInitialDataAction({ throwOnError: false }).catch((error) => {
        console.error('Failed to auto-load marketplace data:', error);
      });
    }
  }, [isAuth, user, autoLoadOnMount, storeState.wallet, storeState.status]);

  // Auto-refresh mechanism
  useEffect(() => {
    if (!isAuth || !user || autoRefreshInterval <= 0) {
      return;
    }

    // Only auto-refresh if not already loading
    if (storeState.status !== 'idle' && 
        storeState.status !== 'success' && 
        storeState.status !== 'error') {
      return;
    }

    const interval = setInterval(() => {
      Promise.all([
        refreshListingsAction({ updateStore: true, throwOnError: false }),
        loadWalletAction({ updateStore: true, throwOnError: false }),
      ]).catch((error) => {
        console.error('Failed to auto-refresh marketplace:', error);
      });
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [isAuth, user, autoRefreshInterval, storeState.status]);

  // Operation wrappers
  const loadInitialData = useCallback(async (): Promise<void> => {
    if (!isAuth || !user) {
      return;
    }
    await loadInitialDataAction({ throwOnError: false });
  }, [isAuth, user]);

  const refreshListings = useCallback(async (filters?: MarketplaceFilters): Promise<void> => {
    if (!isAuth || !user) {
      return;
    }
    await refreshListingsAction({
      filters: filters || storeState.filters,
      updateStore: true,
      throwOnError: false,
    });
  }, [isAuth, user, storeState.filters]);

  const refreshWallet = useCallback(async (): Promise<void> => {
    if (!isAuth || !user) {
      return;
    }
    await loadWalletAction({ throwOnError: false });
  }, [isAuth, user]);

  const createListing = useCallback(async (
    request: CreateListingRequest
  ): Promise<CardMarketplaceListing> => {
    if (!isAuth || !user) {
      throw new Error('User must be authenticated to create a listing');
    }
    const result = await createListingAction(request, { throwOnError: false });
    if (!result.success || !result.data) {
      throw result.error || new Error('Failed to create listing');
    }
    return result.data;
  }, [isAuth, user]);

  const purchaseListing = useCallback(async (
    request: PurchaseListingRequest
  ): Promise<void> => {
    if (!isAuth || !user) {
      throw new Error('User must be authenticated to purchase a listing');
    }
    const result = await purchaseListingAction(request, { throwOnError: false });
    if (!result.success) {
      throw result.error || new Error('Failed to purchase listing');
    }
  }, [isAuth, user]);

  // Optimized selectors (using normalized state)
  const getListingById = useCallback((listingId: string): CardMarketplaceListing | undefined => {
    return selectListingById(storeState, listingId);
  }, [storeState]);

  const getListingsByIds = useCallback((listingIds: string[]): CardMarketplaceListing[] => {
    return selectListingsByIds(storeState, listingIds);
  }, [storeState]);

  const getDesignSetById = useCallback((setId: string) => {
    return selectDesignSetById(storeState, setId);
  }, [storeState]);

  // Filter operations
  const updateFilters = useCallback((updates: Partial<MarketplaceFilters>) => {
    marketplaceStore.getActions().updateFilters(updates);
  }, []);

  const clearFilters = useCallback(() => {
    marketplaceStore.getActions().setFilters({
      search: '',
      selectedTags: [],
      minPrice: null,
      maxPrice: null,
      sortBy: 'relevance',
      sortOrder: 'desc',
    });
  }, []);

  // Granular listing operations
  const addListing = useCallback((listing: CardMarketplaceListing) => {
    marketplaceStore.getActions().addListing(listing);
  }, []);

  const updateListing = useCallback((listingId: string, updates: Partial<CardMarketplaceListing>) => {
    marketplaceStore.getActions().updateListing(listingId, updates);
  }, []);

  const removeListing = useCallback((listingId: string) => {
    marketplaceStore.getActions().removeListing(listingId);
  }, []);

  // Computed values
  const hasListings = useMemo(() => storeState.listings.length > 0, [storeState.listings]);
  const listingsCount = useMemo(() => storeState.listings.length, [storeState.listings]);

  const canPurchase = useCallback((listing: CardMarketplaceListing): boolean => {
    if (!user || !storeState.wallet) {
      return false;
    }
    // Can't purchase own listing
    if (listing.seller_id === user.id) {
      return false;
    }
    // Already purchased
    if (listing.purchased) {
      return false;
    }
    // Out of stock
    if (listing.stock_available !== null && listing.stock_available !== undefined && listing.stock_available <= 0) {
      return false;
    }
    // Insufficient balance
    if (storeState.wallet.balance < listing.price_credits) {
      return false;
    }
    return true;
  }, [user, storeState.wallet]);

  // Status flags
  const isLoading = useMemo(() => 
    storeState.status === 'loading' || (storeState.status === 'idle' && !storeState.wallet),
    [storeState.status, storeState.wallet]
  );
  const isLoadingListings = useMemo(() => 
    storeState.loadingListings || storeState.status === 'loading_listings',
    [storeState.loadingListings, storeState.status]
  );
  const isCreating = useMemo(() => 
    storeState.creating || storeState.status === 'creating',
    [storeState.creating, storeState.status]
  );
  const isPurchasing = useMemo(() => 
    storeState.purchasing || storeState.status === 'purchasing',
    [storeState.purchasing, storeState.status]
  );
  const hasError = useMemo(() => storeState.status === 'error', [storeState.status]);
  const errorMessage = useMemo(() => 
    storeState.error ? storeState.error.message : null,
    [storeState.error]
  );

  // Context value
  const value: MarketplaceContextType = useMemo(() => ({
    // State (from store)
    ...storeState,
    
    // Computed values
    hasListings,
    listingsCount,
    canPurchase,
    
    // Optimized selectors
    getListingById,
    getListingsByIds,
    getDesignSetById,
    
    // Operations
    loadInitialData,
    refreshListings,
    refreshWallet,
    createListing,
    purchaseListing,
    
    // Granular listing operations
    addListing,
    updateListing,
    removeListing,
    
    // Status flags
    isLoading,
    isLoadingListings,
    isCreating,
    isPurchasing,
    hasError,
    errorMessage,
    
    // Filter operations
    updateFilters,
    clearFilters,
  }), [
    storeState,
    hasListings,
    listingsCount,
    canPurchase,
    getListingById,
    getListingsByIds,
    getDesignSetById,
    loadInitialData,
    refreshListings,
    refreshWallet,
    createListing,
    purchaseListing,
    addListing,
    updateListing,
    removeListing,
    isLoading,
    isLoadingListings,
    isCreating,
    isPurchasing,
    hasError,
    errorMessage,
    updateFilters,
    clearFilters,
  ]);

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
};

