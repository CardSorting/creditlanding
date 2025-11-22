import { useState, useCallback } from 'react';
import { CardMarketplaceFilters } from './useCardMarketplaceData';

// Legacy export for backward compatibility
export type MarketplaceFilters = CardMarketplaceFilters;

export interface UseCardMarketplaceFiltersReturn {
  filters: CardMarketplaceFilters;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  updateFilters: (updates: Partial<CardMarketplaceFilters>) => void;
  toggleTagFilter: (tagName: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

// Legacy export for backward compatibility
export type UseMarketplaceFiltersReturn = UseCardMarketplaceFiltersReturn;

const defaultFilters: CardMarketplaceFilters = {
  search: '',
  selectedTags: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
  sortOrder: 'desc',
};

export function useCardMarketplaceFilters(): UseCardMarketplaceFiltersReturn {
  const [filters, setFilters] = useState<CardMarketplaceFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);

  const updateFilters = useCallback((updates: Partial<CardMarketplaceFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const toggleTagFilter = useCallback((tagName: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tagName)
        ? prev.selectedTags.filter((t) => t !== tagName)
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

