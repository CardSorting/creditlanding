'use client';

import { Grid3x3, List, RefreshCw, SlidersHorizontal, Search, Store, X, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CardMarketplaceListing } from '../../services/cardMarketplace';
import { CardListingCard } from './CardListingCard';
import { ListingSkeleton } from '../common/ListingSkeleton';

interface SearchMetadata {
  totalResults?: number;
  searchTime?: number;
  cached?: boolean;
}

interface MarketplaceListingsProps {
  listings: CardMarketplaceListing[];
  loading: boolean;
  viewMode: 'grid' | 'list';
  hasActiveFilters: boolean;
  activeFilterCount: number;
  currentUserId?: string;
  walletBalance: number;
  purchaseTarget: string | null;
  searchQuery?: string;
  searchMetadata?: SearchMetadata | null;
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onToggleFilters: () => void;
  onRefresh: () => void;
  onPurchase: (listingId: string) => void;
  onTagClick: (tagName: string) => void;
  onClearFilters: () => void;
  onCreateListing: () => void;
}

export function MarketplaceListings({
  listings,
  loading,
  viewMode,
  hasActiveFilters,
  activeFilterCount,
  currentUserId,
  walletBalance,
  purchaseTarget,
  searchQuery = '',
  searchMetadata,
  onViewModeChange,
  onToggleFilters,
  onRefresh,
  onPurchase,
  onTagClick,
  onClearFilters,
  onCreateListing,
}: MarketplaceListingsProps) {
  const router = useRouter();
  const dropsCount = listings.filter(l => l.is_drop && l.dropInfo?.isLive).length;
  
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
          <div className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Marketplace</div>
            {dropsCount > 0 && (
              <button
                onClick={() => router.push('/drops')}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30 hover:bg-amber-500/30 transition-colors"
              >
                <Zap className="h-3 w-3" />
                {dropsCount} Live Drop{dropsCount !== 1 ? 's' : ''}
              </button>
            )}
          </div>
          <h2 className="text-3xl font-bold text-white">Browse credit-priced listings</h2>
          {listings.length > 0 && (
            <div className="flex items-center gap-3 mt-1">
              <p className="text-sm text-slate-400">
                {listings.length} {listings.length === 1 ? 'listing' : 'listings'} available
              </p>
              {searchMetadata && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {searchMetadata.cached && (
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300">
                      Cached
                    </span>
                  )}
                  {searchMetadata.searchTime && (
                    <span>
                      {searchMetadata.searchTime}ms
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-2 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-indigo-500/20 text-indigo-200'
                  : 'text-slate-300 hover:text-white'
              }`}
              aria-label="Grid view"
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2 transition-colors ${
                viewMode === 'list'
                  ? 'bg-indigo-500/20 text-indigo-200'
                  : 'text-slate-300 hover:text-white'
              }`}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={onToggleFilters}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 transition-all ${
              hasActiveFilters
                ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/50 shadow-lg shadow-indigo-500/20'
                : 'bg-white/5 text-slate-200 ring-white/10 hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 rounded-full bg-indigo-500 px-2 py-0.5 text-xs font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className={`mt-8 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
          {[...Array(6)].map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className={`mt-8 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
            {listings.map((listing) => {
              const isOwner = listing.seller_id === currentUserId;
              const alreadyBought = listing.purchased;
              const isOutOfStock =
                listing.stock_available !== null &&
                listing.stock_available !== undefined &&
                listing.stock_available <= 0;
              const disabled =
                isOwner ||
                !!alreadyBought ||
                isOutOfStock ||
                walletBalance < listing.price_credits;
              return (
                <CardListingCard
                  key={listing.id}
                  listing={listing}
                  isOwner={isOwner}
                  alreadyBought={!!alreadyBought}
                  isOutOfStock={isOutOfStock}
                  disabled={disabled}
                  walletBalance={walletBalance}
                  onPurchase={onPurchase}
                  purchaseTarget={purchaseTarget}
                  onTagClick={onTagClick}
                  searchQuery={searchQuery}
                />
              );
            })}
          </div>

          {listings.length === 0 && (
            <div className="mt-12 rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-12 text-center backdrop-blur-sm">
              <div className="mx-auto max-w-md">
                <div className="relative mx-auto mb-6 h-24 w-24">
                  <div className="absolute inset-0 rounded-full bg-indigo-500/10 animate-pulse" />
                  <div
                    className="absolute inset-2 rounded-full bg-indigo-500/20 animate-pulse"
                    style={{ animationDelay: '0.5s' }}
                  />
                  <Search className="absolute inset-0 m-auto h-12 w-12 text-slate-500" />
                </div>
                <h4 className="text-xl font-semibold text-white">No listings found</h4>
                <p className="mt-2 text-sm text-slate-400">
                  {hasActiveFilters
                    ? 'Try adjusting your filters to see more results.'
                    : 'No listings yet. Publish your first set to seed the marketplace.'}
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={onClearFilters}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 ring-1 ring-indigo-400/40 hover:bg-indigo-500/30 transition-colors"
                  >
                    <X className="h-4 w-4" />
                    Clear all filters
                  </button>
                )}
                {!hasActiveFilters && currentUserId && (
                  <button
                    onClick={onCreateListing}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-600 hover:to-fuchsia-600 transition-all"
                  >
                    <Store className="h-4 w-4" />
                    Create your first listing
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

