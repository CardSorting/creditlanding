/**
 * Marketplace Selectors
 * 
 * Computed value selectors for marketplace state.
 * Provides efficient, memoized access to derived state.
 * 
 * Industry Best Practices:
 * - Pure functions
 * - Memoization support
 * - Type-safe selectors
 * - Clear selector names
 */

import type { CardMarketplaceListing, MarketplaceFilters, DesignSet, Tag } from './types';
import type { MarketplaceStoreState } from './store';

// ============================================
// Listing Selectors
// ============================================

/**
 * Select all listings
 */
export const selectListings = (state: MarketplaceStoreState): CardMarketplaceListing[] => {
  return state.listings;
};

/**
 * Select listings count
 */
export const selectListingsCount = (state: MarketplaceStoreState): number => {
  return state.listings.length;
};

/**
 * Select listing by ID (optimized with normalized lookup)
 */
export const selectListingById = (state: MarketplaceStoreState, listingId: string): CardMarketplaceListing | undefined => {
  return state.listingsById[listingId];
};

/**
 * Select user's listings
 */
export const selectMyListings = (state: MarketplaceStoreState, userId: string): CardMarketplaceListing[] => {
  return state.listings.filter((listing: CardMarketplaceListing) => listing.seller_id === userId);
};

/**
 * Select purchased listings
 */
export const selectPurchasedListings = (state: MarketplaceStoreState): CardMarketplaceListing[] => {
  return state.listings.filter((listing: CardMarketplaceListing) => listing.purchased === true);
};

/**
 * Select listings by tag
 */
export const selectListingsByTag = (state: MarketplaceStoreState, tagName: string): CardMarketplaceListing[] => {
  return state.listings.filter((listing: CardMarketplaceListing) => 
    listing.tags?.some((tag: Tag) => tag.name === tagName || tag.id === tagName)
  );
};

/**
 * Select listings within price range
 */
export const selectListingsByPriceRange = (
  state: MarketplaceStoreState,
  minPrice: number | null,
  maxPrice: number | null
): CardMarketplaceListing[] => {
  return state.listings.filter((listing: CardMarketplaceListing) => {
    if (minPrice !== null && listing.price_credits < minPrice) {
      return false;
    }
    if (maxPrice !== null && listing.price_credits > maxPrice) {
      return false;
    }
    return true;
  });
};

// ============================================
// Wallet Selectors
// ============================================

/**
 * Select wallet balance
 */
export const selectWalletBalance = (state: MarketplaceStoreState): number => {
  return state.wallet?.balance ?? 0;
};

/**
 * Select user's listings count (from wallet)
 */
export const selectMyListingsCount = (state: MarketplaceStoreState): number => {
  return state.wallet?.myListings?.length ?? 0;
};

/**
 * Select purchases count (from wallet)
 */
export const selectPurchasesCount = (state: MarketplaceStoreState): number => {
  return state.wallet?.purchases?.length ?? 0;
};

// ============================================
// Filter Selectors
// ============================================

/**
 * Select active filters count
 */
export const selectActiveFiltersCount = (state: MarketplaceStoreState): number => {
  let count = 0;
  if (state.filters.search) count++;
  if (state.filters.selectedTags.length > 0) count++;
  if (state.filters.minPrice !== null || state.filters.maxPrice !== null) count++;
  return count;
};

/**
 * Select if filters are active
 */
export const selectHasActiveFilters = (state: MarketplaceStoreState): boolean => {
  return selectActiveFiltersCount(state) > 0;
};

/**
 * Select filtered listings (apply current filters)
 */
export const selectFilteredListings = (state: MarketplaceStoreState): CardMarketplaceListing[] => {
  let filtered = [...state.listings];

  // Apply search filter
  if (state.filters.search) {
    const searchLower = state.filters.search.toLowerCase();
    filtered = filtered.filter((listing: CardMarketplaceListing) =>
      listing.title.toLowerCase().includes(searchLower) ||
      listing.description?.toLowerCase().includes(searchLower) ||
      listing.tags?.some((tag: Tag) => 
        tag.name.toLowerCase().includes(searchLower) ||
        tag.displayName.toLowerCase().includes(searchLower)
      )
    );
  }

  // Apply tag filter
  if (state.filters.selectedTags.length > 0) {
    filtered = filtered.filter((listing: CardMarketplaceListing) =>
      state.filters.selectedTags.every((tagId: string) =>
        listing.tags?.some((tag: Tag) => tag.id === tagId || tag.name === tagId)
      )
    );
  }

  // Apply price filter
  if (state.filters.minPrice !== null) {
    filtered = filtered.filter(listing => listing.price_credits >= state.filters.minPrice!);
  }
  if (state.filters.maxPrice !== null) {
    filtered = filtered.filter(listing => listing.price_credits <= state.filters.maxPrice!);
  }

  // Apply sorting
  filtered.sort((a, b) => {
    let comparison = 0;
    
    switch (state.filters.sortBy) {
      case 'price':
        comparison = a.price_credits - b.price_credits;
        break;
      case 'sales':
        comparison = b.total_sales - a.total_sales;
        break;
      case 'created':
        comparison = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        break;
      case 'updated':
        comparison = new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        break;
      case 'relevance':
      default:
        // Relevance is default, no specific sorting
        comparison = 0;
        break;
    }

    return state.filters.sortOrder === 'asc' ? comparison : -comparison;
  });

  return filtered;
};

// ============================================
// Status Selectors
// ============================================

/**
 * Select if loading
 */
export const selectIsLoading = (state: MarketplaceStoreState): boolean => {
  return state.status === 'loading' || (state.status === 'idle' && !state.wallet);
};

/**
 * Select if loading listings
 */
export const selectIsLoadingListings = (state: MarketplaceStoreState): boolean => {
  return state.loadingListings || state.status === 'loading_listings';
};

/**
 * Select if creating
 */
export const selectIsCreating = (state: MarketplaceStoreState): boolean => {
  return state.creating || state.status === 'creating';
};

/**
 * Select if purchasing
 */
export const selectIsPurchasing = (state: MarketplaceStoreState): boolean => {
  return state.purchasing || state.status === 'purchasing';
};

/**
 * Select error message
 */
export const selectErrorMessage = (state: MarketplaceStoreState): string | null => {
  return state.error ? state.error.message : null;
};

// ============================================
// Utility Selectors
// ============================================

/**
 * Select can purchase listing (checks balance, ownership, stock, etc.)
 */
export const selectCanPurchase = (
  state: MarketplaceStoreState,
  listing: CardMarketplaceListing,
  userId?: string
): boolean => {
  if (!userId || !state.wallet) {
    return false;
  }
  // Can't purchase own listing
  if (listing.seller_id === userId) {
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
  if (state.wallet.balance < listing.price_credits) {
    return false;
  }
  return true;
};

/**
 * Select listings grouped by seller
 */
export const selectListingsBySeller = (
  state: MarketplaceStoreState
): Record<string, CardMarketplaceListing[]> => {
  const grouped: Record<string, CardMarketplaceListing[]> = {};
  
  state.listings.forEach((listing: CardMarketplaceListing) => {
    const sellerId = listing.seller_id;
    if (!grouped[sellerId]) {
      grouped[sellerId] = [];
    }
    grouped[sellerId].push(listing);
  });
  
  return grouped;
};

// ============================================
// Optimized Selectors Using Normalized State
// ============================================

/**
 * Select multiple listings by IDs (optimized batch lookup)
 */
export const selectListingsByIds = (
  state: MarketplaceStoreState,
  listingIds: string[]
): CardMarketplaceListing[] => {
  return listingIds
    .map(id => state.listingsById[id])
    .filter((listing): listing is CardMarketplaceListing => listing !== undefined);
};

/**
 * Select design set by ID (optimized lookup)
 */
export const selectDesignSetById = (
  state: MarketplaceStoreState,
  setId: string
): DesignSet | undefined => {
  return state.designSetsById[setId];
};

/**
 * Select design sets by IDs (optimized batch lookup)
 */
export const selectDesignSetsByIds = (
  state: MarketplaceStoreState,
  setIds: string[]
): DesignSet[] => {
  return setIds
    .map(id => state.designSetsById[id])
    .filter((set): set is DesignSet => set !== undefined);
};

