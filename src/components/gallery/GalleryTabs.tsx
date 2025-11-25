/**
 * Gallery tabs component for switching between My Designs, Purchased, and Avatars
 */

'use client';

import { Palette, ShoppingBag, UserCircle } from 'lucide-react';

interface GalleryTabsProps {
  activeTab: 'my-designs' | 'purchased' | 'avatars';
  onTabChange: (tab: 'my-designs' | 'purchased' | 'avatars') => void;
}

export const GalleryTabs = ({ activeTab, onTabChange }: GalleryTabsProps) => {
  return (
    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 -mx-3 sm:mx-0 px-3 sm:px-0 scrollbar-none">
      <button
        onClick={() => onTabChange('my-designs')}
        className={`px-4 py-2 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all whitespace-nowrap touch-manipulation active:scale-95 flex items-center gap-2 ${
          activeTab === 'my-designs'
            ? 'bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 shadow-sm shadow-indigo-500/20'
            : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white active:bg-slate-700/50'
        }`}
      >
        <Palette className="w-4 h-4" />
        My Designs
      </button>
      <button
        onClick={() => onTabChange('purchased')}
        className={`px-4 py-2 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all whitespace-nowrap touch-manipulation active:scale-95 flex items-center gap-2 ${
          activeTab === 'purchased'
            ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-500/20'
            : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white active:bg-slate-700/50'
        }`}
      >
        <ShoppingBag className="w-4 h-4" />
        Purchased
      </button>
      <button
        onClick={() => onTabChange('avatars')}
        className={`px-4 py-2 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all whitespace-nowrap touch-manipulation active:scale-95 flex items-center gap-2 ${
          activeTab === 'avatars'
            ? 'bg-purple-500/20 border border-purple-500/50 text-purple-300 shadow-sm shadow-purple-500/20'
            : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white active:bg-slate-700/50'
        }`}
      >
        <UserCircle className="w-4 h-4" />
        Avatars
      </button>
    </div>
  );
};

