import { useState, useCallback } from 'react';
import type { MarketplaceFilters } from '../services/marketplace/types';

// Legacy export for backward compatibility
export type CardMarketplaceFilters = MarketplaceFilters;

// Legacy export for backward compatibility
export type MarketplaceFiltersType = MarketplaceFilters;

export interface UseCardMarketplaceFiltersReturn {
  filters: MarketplaceFilters;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  updateFilters: (updates: Partial<MarketplaceFilters>) => void;
  toggleTagFilter: (tagName: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

// Legacy export for backward compatibility
export type UseMarketplaceFiltersReturn = UseCardMarketplaceFiltersReturn;

const defaultFilters: MarketplaceFilters = {
  search: '',
  selectedTags: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
  sortOrder: 'desc',
};

export function useCardMarketplaceFilters(): UseCardMarketplaceFiltersReturn {
  const [filters, setFilters] = useState<MarketplaceFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);

  const updateFilters = useCallback((updates: Partial<MarketplaceFilters>) => {
    setFilters((prev: MarketplaceFilters) => ({ ...prev, ...updates }));
  }, []);

  const toggleTagFilter = useCallback((tagName: string) => {
    setFilters((prev: MarketplaceFilters) => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tagName)
        ? prev.selectedTags.filter((t: string) => t !== tagName)
        : [...prev.selectedTags, tagName],
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const hasActiveFilters =
    !!filters.search ||
    filters.selectedTags.length > 0 ||
    filters.minPrice !== null ||
    filters.maxPrice !== null;

  return {
    filters,
    showFilters,
    setShowFilters,
    updateFilters,
    toggleTagFilter,
    clearFilters,
    hasActiveFilters,
  };
}

// Legacy export for backward compatibility
export const useMarketplaceFilters = useCardMarketplaceFilters;

