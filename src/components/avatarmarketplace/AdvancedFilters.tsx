/**
 * Advanced Filters Component
 * E-commerce and trading-inspired filtering with price sliders, presets, and multi-select
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';

export interface AdvancedFilterOptions {
  minPrice?: number;
  maxPrice?: number;
  attributionType?: string[];
  originalCreatorOnly?: boolean;
  sortBy?: 'price' | 'created' | 'sales' | 'trending' | 'volume';
  sortOrder?: 'asc' | 'desc';
}

interface AdvancedFiltersProps {
  filters: AdvancedFilterOptions;
  onFiltersChange: (filters: AdvancedFilterOptions) => void;
  priceRange: { min: number; max: number };
  floorPrice?: number;
  onClose?: () => void;
}

const FILTER_PRESETS = [
  {
    id: 'under-100',
    label: 'Under 100 Credits',
    filters: { maxPrice: 100 },
  },
  {
    id: 'trending',
    label: 'Trending',
    filters: { sortBy: 'trending' as const },
  },
  {
    id: 'new-listings',
    label: 'New Listings',
    filters: { sortBy: 'created' as const, sortOrder: 'desc' as const },
  },
  {
    id: 'original-only',
    label: 'Original Creations',
    filters: { originalCreatorOnly: true },
  },
  {
    id: 'high-volume',
    label: 'High Volume',
    filters: { sortBy: 'volume' as const, sortOrder: 'desc' as const },
  },
  {
    id: 'low-price',
    label: 'Lowest Price',
    filters: { sortBy: 'price' as const, sortOrder: 'asc' as const },
  },
];

const ATTRIBUTION_TYPES = [
  { value: 'original', label: 'Original' },
  { value: 'derivative', label: 'Derivative' },
  { value: 'remix', label: 'Remix' },
  { value: 'collaboration', label: 'Collaboration' },
];

export function AdvancedFilters({
  filters,
  onFiltersChange,
  priceRange,
  floorPrice,
  onClose,
}: AdvancedFiltersProps) {
  const [localFilters, setLocalFilters] = useState<AdvancedFilterOptions>(filters);
  const [priceSliderMin, setPriceSliderMin] = useState(filters.minPrice || priceRange.min);
  const [priceSliderMax, setPriceSliderMax] = useState(filters.maxPrice || priceRange.max);

  useEffect(() => {
    setLocalFilters(filters);
    setPriceSliderMin(filters.minPrice || priceRange.min);
    setPriceSliderMax(filters.maxPrice || priceRange.max);
  }, [filters, priceRange]);

  const updateFilter = useCallback((updates: Partial<AdvancedFilterOptions>) => {
    const newFilters = { ...localFilters, ...updates };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  }, [localFilters, onFiltersChange]);

  const applyPreset = useCallback((preset: typeof FILTER_PRESETS[0]) => {
    const newFilters = { ...localFilters, ...preset.filters };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  }, [localFilters, onFiltersChange]);

  const clearFilters = useCallback(() => {
    const cleared: AdvancedFilterOptions = {};
    setLocalFilters(cleared);
    setPriceSliderMin(priceRange.min);
    setPriceSliderMax(priceRange.max);
    onFiltersChange(cleared);
  }, [onFiltersChange, priceRange]);

  const toggleAttributionType = useCallback((type: string) => {
    const current = localFilters.attributionType || [];
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type];
    updateFilter({ attributionType: updated.length > 0 ? updated : undefined });
  }, [localFilters.attributionType, updateFilter]);

  const hasActiveFilters = 
    localFilters.minPrice !== undefined ||
    localFilters.maxPrice !== undefined ||
    (localFilters.attributionType && localFilters.attributionType.length > 0) ||
    localFilters.originalCreatorOnly ||
    localFilters.sortBy !== undefined;

  return (
    <div className="bg-gradient-to-br from-slate-900/95 to-slate-950/95 backdrop-blur-xl border-2 border-slate-700/50 rounded-2xl p-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/30">
            <SlidersHorizontal className="w-5 h-5 text-purple-300" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Advanced Filters</h3>
            <p className="text-sm text-slate-400">Refine your search</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Clear All
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Presets */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
          Quick Filters
        </label>
        <div className="flex flex-wrap gap-2">
          {FILTER_PRESETS.map((preset) => {
            const isActive = Object.keys(preset.filters).every(
              key => localFilters[key as keyof AdvancedFilterOptions] === preset.filters[key as keyof typeof preset.filters]
            );
            return (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border-2 border-purple-500/50 text-purple-200 shadow-lg shadow-purple-500/20'
                    : 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-800/70 hover:border-purple-500/30'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wide">
            Price Range
          </label>
          {floorPrice && (
            <span className="text-xs text-purple-400 font-semibold">
              Floor: {floorPrice.toLocaleString()} credits
            </span>
          )}
        </div>
        <div className="space-y-4">
          {/* Dual Range Slider */}
          <div className="relative h-2">
            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              value={priceSliderMin}
              onChange={(e) => {
                const value = parseInt(e.target.value, 10);
                setPriceSliderMin(value);
                if (value <= priceSliderMax) {
                  updateFilter({ minPrice: value > priceRange.min ? value : undefined });
                }
              }}
              className="absolute w-full h-2 rounded-lg appearance-none cursor-pointer z-10"
              style={{
                WebkitAppearance: 'none',
                appearance: 'none',
                background: `linear-gradient(to right, 
                  transparent ${((priceSliderMin - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%, 
                  rgb(168, 85, 247) ${((priceSliderMin - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%, 
                  rgb(168, 85, 247) ${((priceSliderMax - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%, 
                  transparent ${((priceSliderMax - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%)`,
              }}
            />
            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              value={priceSliderMax}
              onChange={(e) => {
                const value = parseInt(e.target.value, 10);
                setPriceSliderMax(value);
                if (value >= priceSliderMin) {
                  updateFilter({ maxPrice: value < priceRange.max ? value : undefined });
                }
              }}
              className="absolute w-full h-2 bg-transparent rounded-lg appearance-none cursor-pointer z-20"
              style={{
                WebkitAppearance: 'none',
                appearance: 'none',
              }}
            />
            {/* Slider Thumb Styles */}
            <style>{`
              input[type="range"]::-webkit-slider-thumb {
                -webkit-appearance: none;
                appearance: none;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: rgb(168, 85, 247);
                border: 2px solid white;
                cursor: pointer;
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                transition: all 0.2s;
              }
              input[type="range"]::-webkit-slider-thumb:hover {
                transform: scale(1.1);
                box-shadow: 0 4px 8px rgba(168, 85, 247, 0.4);
              }
              input[type="range"]::-moz-range-thumb {
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: rgb(168, 85, 247);
                border: 2px solid white;
                cursor: pointer;
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                transition: all 0.2s;
              }
              input[type="range"]::-moz-range-thumb:hover {
                transform: scale(1.1);
                box-shadow: 0 4px 8px rgba(168, 85, 247, 0.4);
              }
            `}</style>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <label className="block text-xs text-slate-400 mb-1">Min</label>
              <input
                type="number"
                min={priceRange.min}
                max={priceRange.max}
                value={priceSliderMin}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10) || priceRange.min;
                  const clamped = Math.max(priceRange.min, Math.min(value, priceSliderMax));
                  setPriceSliderMin(clamped);
                  updateFilter({ minPrice: clamped > priceRange.min ? clamped : undefined });
                }}
                className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div className="pt-6 text-slate-500">-</div>
            <div className="flex-1">
              <label className="block text-xs text-slate-400 mb-1">Max</label>
              <input
                type="number"
                min={priceRange.min}
                max={priceRange.max}
                value={priceSliderMax}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10) || priceRange.max;
                  const clamped = Math.min(priceRange.max, Math.max(value, priceSliderMin));
                  setPriceSliderMax(clamped);
                  updateFilter({ maxPrice: clamped < priceRange.max ? clamped : undefined });
                }}
                className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Attribution Type */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
          Attribution Type
        </label>
        <div className="flex flex-wrap gap-2">
          {ATTRIBUTION_TYPES.map((type) => {
            const isSelected = localFilters.attributionType?.includes(type.value);
            return (
              <button
                key={type.value}
                onClick={() => toggleAttributionType(type.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-blue-500/20 border-2 border-blue-500/50 text-blue-200'
                    : 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Original Creator Only */}
      <div className="mb-6">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={localFilters.originalCreatorOnly || false}
            onChange={(e) => updateFilter({ originalCreatorOnly: e.target.checked || undefined })}
            className="w-5 h-5 rounded border-slate-700 bg-slate-800 text-purple-500 focus:ring-2 focus:ring-purple-500/50 cursor-pointer"
          />
          <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
            Original creations only
          </span>
        </label>
      </div>

      {/* Sort Options */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
          Sort By
        </label>
        <div className="grid grid-cols-2 gap-3">
          <select
            value={localFilters.sortBy || 'created'}
            onChange={(e) => updateFilter({ sortBy: e.target.value as any || undefined })}
            className="px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          >
            <option value="created">Date Listed</option>
            <option value="price">Price</option>
            <option value="sales">Sales Count</option>
            <option value="trending">Trending</option>
            <option value="volume">Volume</option>
          </select>
          <select
            value={localFilters.sortOrder || 'desc'}
            onChange={(e) => updateFilter({ sortOrder: e.target.value as 'asc' | 'desc' || undefined })}
            className="px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="pt-4 border-t border-slate-700/50">
          <div className="flex flex-wrap gap-2">
            {localFilters.minPrice !== undefined && (
              <span className="px-3 py-1.5 bg-purple-500/20 border border-purple-500/30 rounded-lg text-xs text-purple-200 flex items-center gap-2">
                Min: {localFilters.minPrice.toLocaleString()}
                <button onClick={() => updateFilter({ minPrice: undefined })}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {localFilters.maxPrice !== undefined && (
              <span className="px-3 py-1.5 bg-purple-500/20 border border-purple-500/30 rounded-lg text-xs text-purple-200 flex items-center gap-2">
                Max: {localFilters.maxPrice.toLocaleString()}
                <button onClick={() => updateFilter({ maxPrice: undefined })}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {localFilters.attributionType?.map(type => (
              <span key={type} className="px-3 py-1.5 bg-blue-500/20 border border-blue-500/30 rounded-lg text-xs text-blue-200 flex items-center gap-2">
                {ATTRIBUTION_TYPES.find(t => t.value === type)?.label}
                <button onClick={() => toggleAttributionType(type)}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {localFilters.originalCreatorOnly && (
              <span className="px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-xs text-emerald-200 flex items-center gap-2">
                Original Only
                <button onClick={() => updateFilter({ originalCreatorOnly: undefined })}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

