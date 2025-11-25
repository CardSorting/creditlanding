/**
 * Empty state component for purchased designs tab
 */

'use client';

import { ShoppingBag, ArrowRight } from 'lucide-react';

interface PurchasedEmptyStateProps {
  onBrowseMarketplace: () => void;
}

export const PurchasedEmptyState = ({ onBrowseMarketplace }: PurchasedEmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="relative w-full max-w-2xl mb-12">
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-2xl animate-pulse-slow"></div>
            <div className="relative p-8 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
              <ShoppingBag className="w-24 h-24 text-slate-600" />
            </div>
          </div>
        </div>
      </div>
      <div className="text-center max-w-lg space-y-6">
        <h2 className="text-4xl sm:text-5xl font-display font-bold text-white">
          No <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
            Purchased Items
          </span> Yet
        </h2>
        <p className="text-lg text-slate-400 leading-relaxed">
          Browse the marketplace to discover and purchase amazing designs from other creators.
        </p>
        <button
          onClick={onBrowseMarketplace}
          className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-semibold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 active:scale-100"
        >
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 opacity-0 group-hover:opacity-20 blur-xl transition-opacity"></div>
          <ShoppingBag className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" />
          <span className="relative z-10">Browse Marketplace</span>
          <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

