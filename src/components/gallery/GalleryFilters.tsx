/**
 * Gallery filters component for filtering by variant type or avatar status
 */

'use client';

import { Filter } from 'lucide-react';

type DesignFilter = 'all' | 'alpha' | 'beta';
type AvatarStatusFilter = 'all' | 'pending' | 'processing' | 'completed' | 'failed';

interface GalleryFiltersProps {
  activeTab: 'my-designs' | 'purchased' | 'avatars';
  filter?: DesignFilter;
  avatarStatusFilter?: AvatarStatusFilter;
  onFilterChange?: (filter: DesignFilter) => void;
  onAvatarStatusFilterChange?: (filter: AvatarStatusFilter) => void;
}

export const GalleryFilters = ({ 
  activeTab, 
  filter, 
  avatarStatusFilter,
  onFilterChange,
  onAvatarStatusFilterChange
}: GalleryFiltersProps) => {
  if (activeTab === 'avatars') {
    return (
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="text-xs sm:text-sm font-medium hidden sm:inline">Filter:</span>
        </div>
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 -mx-3 sm:mx-0 px-3 sm:px-0 scrollbar-none">
          {(['all', 'completed', 'processing', 'pending', 'failed'] as const).map((filterType) => (
            <button
              key={filterType}
              onClick={() => onAvatarStatusFilterChange?.(filterType)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all capitalize whitespace-nowrap touch-manipulation active:scale-95 ${
                avatarStatusFilter === filterType
                  ? 'bg-purple-500/20 border border-purple-500/50 text-purple-300 shadow-sm shadow-purple-500/20'
                  : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white active:bg-slate-700/50'
              }`}
            >
              {filterType}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Filter className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
        <span className="text-xs sm:text-sm font-medium hidden sm:inline">Filter:</span>
      </div>
      <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 -mx-3 sm:mx-0 px-3 sm:px-0 scrollbar-none">
        {(['all', 'alpha', 'beta'] as const).map((filterType) => (
          <button
            key={filterType}
            onClick={() => onFilterChange?.(filterType)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all capitalize whitespace-nowrap touch-manipulation active:scale-95 ${
              filter === filterType
                ? 'bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 shadow-sm shadow-indigo-500/20'
                : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white active:bg-slate-700/50'
            }`}
          >
            {filterType}
          </button>
        ))}
      </div>
    </div>
  );
};

