import { Grid3x3, List, RefreshCw, SlidersHorizontal, Search, Store, X } from 'lucide-react';
import { MarketplaceListing } from '../../services/marketplace';
import { ListingCard } from '../ListingCard';
import { ListingSkeleton } from '../ListingSkeleton';

interface MarketplaceListingsProps {
  listings: MarketplaceListing[];
  loading: boolean;
  viewMode: 'grid' | 'list';
  hasActiveFilters: boolean;
  activeFilterCount: number;
  currentUserId?: string;
  walletBalance: number;
  purchaseTarget: string | null;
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
  onViewModeChange,
  onToggleFilters,
  onRefresh,
  onPurchase,
  onTagClick,
  onClearFilters,
  onCreateListing,
}: MarketplaceListingsProps) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-slate-400">Marketplace</div>
          <h3 className="text-2xl font-semibold">Browse credit-priced listings</h3>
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
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition ${
              hasActiveFilters
                ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/40'
                : 'bg-white/5 text-slate-200 ring-white/10 hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 rounded-full bg-indigo-500 px-1.5 py-0.5 text-xs">
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className={`mt-6 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
          {[...Array(6)].map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className={`mt-6 grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-1'}`}>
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
                <ListingCard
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

