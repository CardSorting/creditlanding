'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';
import type { MarketplaceFilters as FiltersType } from '../../services/marketplace/types';
import { Tag, CardMarketplaceListing } from '../../services/cardMarketplace';
import { useDebounce } from '../../hooks/useDebounce';
import { MarketplaceSearchSuggestions } from './MarketplaceSearchSuggestions';
import { addRecentSearch, clearRecentSearches, trackSearch } from '../../utils/cardMarketplace';
import { validateSearchQuery, isLikelyTypo } from '../../utils/cardMarketplaceSearchValidation';

interface MarketplaceFiltersProps {
  filters: FiltersType;
  popularTags: Tag[];
  listings: CardMarketplaceListing[];
  showFilters: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (search: string) => void;
  onToggleTagFilter: (tagName: string) => void;
  onToggleFilters: () => void;
  onClearFilters: () => void;
  onFilterChange: (updates: Partial<FiltersType>) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

export function MarketplaceFilters({
  filters,
  popularTags,
  listings,
  showFilters,
  hasActiveFilters,
  onSearchChange,
  onToggleTagFilter,
  onToggleFilters: _onToggleFilters,
  onClearFilters,
  onFilterChange,
  searchInputRef: externalRef,
}: MarketplaceFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const internalRef = useRef<HTMLInputElement>(null);
  const searchInputRef = externalRef || internalRef;
  const debouncedSearch = useDebounce(localSearch, 300);

  // Update parent when debounced search changes
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onSearchChange(debouncedSearch);
      if (debouncedSearch.trim()) {
        trackSearch(debouncedSearch);
      }
    }
  }, [debouncedSearch, filters.search, onSearchChange]);

  // Sync local search with filters.search when it changes externally
  useEffect(() => {
    setLocalSearch(filters.search);
  }, [filters.search]);

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    setShowSuggestions(true);
    setValidationError(null);

    // Real-time validation feedback
    if (value.trim()) {
      const validation = validateSearchQuery(value);
      if (!validation.isValid && validation.errors.length > 0) {
        setValidationError(validation.errors[0]);
      } else if (isLikelyTypo(value)) {
        setValidationError('Did you mean to search for more characters?');
      }
    }
  };

  const handleSearchSelect = (query: string) => {
    setLocalSearch(query);
    setShowSuggestions(false);
    onSearchChange(query);
    addRecentSearch(query);
    trackSearch(query);
    searchInputRef.current?.blur();
  };

  const handleSearchFocus = () => {
    setShowSuggestions(true);
  };

  const handleSearchBlur = () => {
    // Delay hiding suggestions to allow click events
    setTimeout(() => setShowSuggestions(false), 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setLocalSearch('');
      onSearchChange('');
      setShowSuggestions(false);
      searchInputRef.current?.blur();
    } else if (e.key === 'Enter') {
      setShowSuggestions(false);
      if (localSearch.trim()) {
        addRecentSearch(localSearch);
        trackSearch(localSearch);
      }
      searchInputRef.current?.blur();
    }
  };

  return (
    <div className="mt-10 space-y-6">
      <div className="relative">
        <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={localSearch}
          onChange={(e) => handleSearchChange(e.target.value)}
          onFocus={handleSearchFocus}
          onBlur={handleSearchBlur}
          onKeyDown={handleKeyDown}
          placeholder="Search listings by title, description, or tags... (Press Cmd/Ctrl+K)"
          aria-label="Search marketplace listings"
          aria-describedby={validationError ? "search-error" : undefined}
          aria-invalid={!!validationError}
          className={`w-full rounded-xl border backdrop-blur-sm pl-14 pr-5 py-4 text-base text-white placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
            validationError
              ? 'border-red-400/50 bg-slate-900/80 focus:border-red-400 focus:ring-red-400/30'
              : 'border-white/10 bg-slate-900/80 focus:border-indigo-400 focus:ring-indigo-400/30'
          }`}
        />
        {validationError && (
          <div
            id="search-error"
            role="alert"
            className="absolute left-5 top-full mt-2 flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-400/30"
          >
            <AlertCircle className="h-4 w-4" />
            <span>{validationError}</span>
          </div>
        )}
        {showSuggestions && !validationError && (
          <MarketplaceSearchSuggestions
            query={localSearch}
            listings={listings}
            tags={popularTags}
            onSelect={handleSearchSelect}
            onClear={clearRecentSearches}
          />
        )}
      </div>

      {/* Popular Tags */}
      {popularTags.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm font-semibold text-slate-300 uppercase tracking-wide">Popular tags</div>
          <div className="flex flex-wrap items-center gap-2.5">
            {popularTags.slice(0, 12).map((tag) => (
              <button
                key={tag.id}
                onClick={() => onToggleTagFilter(tag.name)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  filters.selectedTags.includes(tag.name)
                    ? 'bg-indigo-500/20 text-indigo-200 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20'
                }`}
              >
                {tag.displayName}
                {tag.usageCount > 0 && (
                  <span className={`ml-1.5 ${filters.selectedTags.includes(tag.name) ? 'text-indigo-300' : 'text-slate-400'}`}>
                    ({tag.usageCount})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Filters */}
      {showFilters && (
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-sm p-8 ring-1 ring-white/10 animate-fadeIn">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-1">Advanced Filters</h3>
            <p className="text-sm text-slate-400">Refine your search with specific criteria</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-300 uppercase tracking-wide">Price Range</label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice || ''}
                  onChange={(e) =>
                    onFilterChange({
                      minPrice: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice || ''}
                  onChange={(e) =>
                    onFilterChange({
                      maxPrice: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-300 uppercase tracking-wide">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onFilterChange({ sortBy: e.target.value as FiltersType['sortBy'] })
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
              >
                <option value="relevance">Relevance</option>
                <option value="price">Price</option>
                <option value="sales">Sales</option>
                <option value="created">Newest</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
            <div>
              <label className="mb-3 block text-sm font-semibold text-slate-300 uppercase tracking-wide">Order</label>
              <select
                value={filters.sortOrder}
                onChange={(e) =>
                  onFilterChange({ sortOrder: e.target.value as 'asc' | 'desc' })
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="mt-6 text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="space-y-3 pt-2 border-t border-white/5">
          <div className="text-sm font-semibold text-slate-300 uppercase tracking-wide">Active filters</div>
          <div className="flex flex-wrap items-center gap-2.5">
            {filters.search && (
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-500/20">
                Search: "{filters.search}"
                <button
                  onClick={() => onSearchChange('')}
                  className="hover:text-indigo-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            {filters.selectedTags.map((tag: string) => (
              <span
                key={tag}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-500/20"
              >
                {tag}
                <button
                  onClick={() => onToggleTagFilter(tag)}
                  className="hover:text-indigo-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
            {(filters.minPrice || filters.maxPrice) && (
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 ring-2 ring-indigo-400/50 shadow-lg shadow-indigo-500/20">
                Price: {filters.minPrice || 0}-{filters.maxPrice || '∞'}
                <button
                  onClick={() => onFilterChange({ minPrice: null, maxPrice: null })}
                  className="hover:text-indigo-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

