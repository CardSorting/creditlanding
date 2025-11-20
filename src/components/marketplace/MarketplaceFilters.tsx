import { Search, X, SlidersHorizontal } from 'lucide-react';
import { MarketplaceFilters as FiltersType } from '../../hooks/useMarketplaceData';
import { Tag } from '../../services/marketplace';

interface MarketplaceFiltersProps {
  filters: FiltersType;
  popularTags: Tag[];
  showFilters: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (search: string) => void;
  onToggleTagFilter: (tagName: string) => void;
  onToggleFilters: () => void;
  onClearFilters: () => void;
  onFilterChange: (updates: Partial<FiltersType>) => void;
}

export function MarketplaceFilters({
  filters,
  popularTags,
  showFilters,
  hasActiveFilters,
  onSearchChange,
  onToggleTagFilter,
  onToggleFilters,
  onClearFilters,
  onFilterChange,
}: MarketplaceFiltersProps) {
  return (
    <div className="mt-6 space-y-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search listings by title, description, or tags..."
          className="w-full rounded-xl border border-white/10 bg-slate-900/70 pl-12 pr-4 py-3 text-sm text-white placeholder-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
        />
      </div>

      {/* Popular Tags */}
      {popularTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-400">Popular tags:</span>
          {popularTags.slice(0, 12).map((tag) => (
            <button
              key={tag.id}
              onClick={() => onToggleTagFilter(tag.name)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                filters.selectedTags.includes(tag.name)
                  ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                  : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
              }`}
            >
              {tag.displayName}
              {tag.usageCount > 0 && (
                <span className="ml-1.5 text-slate-400">({tag.usageCount})</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Advanced Filters */}
      {showFilters && (
        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-6 ring-1 ring-white/10 animate-fadeIn">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Price Range</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice || ''}
                  onChange={(e) =>
                    onFilterChange({
                      minPrice: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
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
                  className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onFilterChange({ sortBy: e.target.value as FiltersType['sortBy'] })
                }
                className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              >
                <option value="relevance">Relevance</option>
                <option value="price">Price</option>
                <option value="sales">Sales</option>
                <option value="created">Newest</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Order</label>
              <select
                value={filters.sortOrder}
                onChange={(e) =>
                  onFilterChange({ sortOrder: e.target.value as 'asc' | 'desc' })
                }
                className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="mt-4 text-sm text-indigo-300 hover:text-indigo-200"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-400">Active filters:</span>
          {filters.search && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40">
              Search: "{filters.search}"
              <button
                onClick={() => onSearchChange('')}
                className="hover:text-indigo-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.selectedTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40"
            >
              {tag}
              <button
                onClick={() => onToggleTagFilter(tag)}
                className="hover:text-indigo-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {(filters.minPrice || filters.maxPrice) && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-200 ring-1 ring-indigo-400/40">
              Price: {filters.minPrice || 0}-{filters.maxPrice || '∞'}
              <button
                onClick={() => onFilterChange({ minPrice: null, maxPrice: null })}
                className="hover:text-indigo-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

