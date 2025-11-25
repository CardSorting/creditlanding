'use client';

import { Clock, X, TrendingUp, Tag as TagIcon, FileText } from 'lucide-react';
import { getRecentSearches, getPopularSearches, generateSearchSuggestions } from '../../utils/cardMarketplace';
import { CardMarketplaceListing, Tag } from '../../services/cardMarketplace';

interface MarketplaceSearchSuggestionsProps {
  query: string;
  listings: CardMarketplaceListing[];
  tags: Tag[];
  onSelect: (query: string) => void;
  onClear: () => void;
  className?: string;
}

export function MarketplaceSearchSuggestions({
  query,
  listings,
  tags,
  onSelect,
  onClear,
  className = '',
}: MarketplaceSearchSuggestionsProps) {
  const recentSearches = getRecentSearches(5);
  const popularSearches = getPopularSearches(5);
  const suggestions = generateSearchSuggestions(query, listings, tags, recentSearches, 5);

  if (!query.trim() && recentSearches.length === 0 && popularSearches.length === 0) {
    return null;
  }

  return (
    <div
      className={`absolute top-full left-0 right-0 mt-2 rounded-xl border-2 border-indigo-400/40 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-4 ring-1 ring-indigo-400/50 shadow-xl backdrop-blur z-50 max-h-96 overflow-y-auto ${className}`}
    >
      {query.trim() && suggestions.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Suggestions
            </span>
          </div>
          <div className="space-y-1">
            {suggestions.map((suggestion, index) => {
              const Icon = suggestion.type === 'tag' ? TagIcon : FileText;
              return (
                <button
                  key={`${suggestion.text}-${index}`}
                  onClick={() => onSelect(suggestion.text)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-200 transition-colors flex items-center gap-2"
                  aria-label={`Search for ${suggestion.text}`}
                >
                  <Icon className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                  <span className="flex-1">{suggestion.text}</span>
                  {suggestion.type === 'recent' && (
                    <span className="text-xs text-slate-500">Recent</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!query.trim() && recentSearches.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Recent Searches
            </span>
            <button
              onClick={onClear}
              className="text-xs text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          </div>
          <div className="space-y-1">
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => onSelect(search)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-200 transition-colors flex items-center gap-2"
              >
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {search}
              </button>
            ))}
          </div>
        </div>
      )}

      {!query.trim() && popularSearches.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Popular Searches
            </span>
          </div>
          <div className="space-y-1">
            {popularSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => onSelect(search.query)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-500/10 hover:text-indigo-200 transition-colors flex items-center justify-between"
              >
                <span>{search.query}</span>
                <span className="text-xs text-slate-500">{search.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

