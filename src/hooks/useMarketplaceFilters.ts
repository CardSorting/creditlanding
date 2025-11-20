import { useState, useCallback } from 'react';
import { MarketplaceFilters } from './useMarketplaceData';

export interface UseMarketplaceFiltersReturn {
  filters: MarketplaceFilters;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  updateFilters: (updates: Partial<MarketplaceFilters>) => void;
  toggleTagFilter: (tagName: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

const defaultFilters: MarketplaceFilters = {
  search: '',
  selectedTags: [],
  minPrice: null,
  maxPrice: null,
  sortBy: 'relevance',
  sortOrder: 'desc',
};

export function useMarketplaceFilters(): UseMarketplaceFiltersReturn {
  const [filters, setFilters] = useState<MarketplaceFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);

  const updateFilters = useCallback((updates: Partial<MarketplaceFilters>) => {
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

