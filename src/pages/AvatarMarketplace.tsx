/**
 * Avatar Marketplace Page
 * OpenSea-style marketplace for avatars with community focus
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Sparkles, 
  Grid3x3, 
  List, 
  Search, 
  SlidersHorizontal, 
  RefreshCw,
  X,
  TrendingUp,
  Users,
  Store
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  getAvatarListings, 
  createAvatarListing, 
  purchaseAvatarListing,
  getTopCreators,
  type AvatarListing,
  type CreatorStats
} from '../services/avatarMarketplace';
import { getMyAvatars, type AvatarRequest } from '../services/avatarforge/avatarApiService';
import { getWalletSummary } from '../services/marketplace';
import { AvatarMarketplaceCard } from '../components/avatarmarketplace/AvatarMarketplaceCard';
import { TopCreatorsSection } from '../components/avatarmarketplace/CreatorHighlight';
import { AvatarListingForm } from '../components/avatarmarketplace/AvatarListingForm';
import { ListingSkeleton } from '../components/ListingSkeleton';

export default function AvatarMarketplace() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // State
  const [listings, setListings] = useState<AvatarListing[]>([]);
  const [topCreators, setTopCreators] = useState<CreatorStats[]>([]);
  const [myAvatars, setMyAvatars] = useState<AvatarRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingCreators, setLoadingCreators] = useState(false);
  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);

  // Filters
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState<'active' | 'paused' | 'sold' | 'cancelled' | 'all'>(
    (searchParams.get('status') as any) || 'active'
  );
  const [minPrice, setMinPrice] = useState<number | undefined>(
    searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!, 10) : undefined
  );
  const [maxPrice, setMaxPrice] = useState<number | undefined>(
    searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!, 10) : undefined
  );
  const [sortBy, setSortBy] = useState<'price' | 'created' | 'sales'>(
    (searchParams.get('sortBy') as any) || 'created'
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc'
  );

  // Pagination
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [offset, setOffset] = useState(0);

  // Load listings
  const loadListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const result = await getAvatarListings({
        status,
        sellerId: searchParams.get('sellerId') || undefined,
        minPrice,
        maxPrice,
        search: search || undefined,
        sortBy,
        sortOrder,
        limit,
        offset,
      });
      setListings(result.listings);
      setTotal(result.total);
    } catch (err: any) {
      setError(err?.message || 'Failed to load listings');
    } finally {
      setLoadingListings(false);
      setLoading(false);
    }
  }, [status, minPrice, maxPrice, search, sortBy, sortOrder, limit, offset, searchParams]);

  // Load top creators
  const loadTopCreators = useCallback(async () => {
    setLoadingCreators(true);
    try {
      const creators = await getTopCreators(6);
      setTopCreators(creators);
    } catch (err) {
      console.error('Failed to load top creators:', err);
    } finally {
      setLoadingCreators(false);
    }
  }, []);

  // Load user avatars
  const loadMyAvatars = useCallback(async () => {
    if (!user) return;
    try {
      const result = await getMyAvatars({ status: 'completed', limit: 100 });
      setMyAvatars(result.avatars);
    } catch (err) {
      console.error('Failed to load avatars:', err);
    }
  }, [user]);

  // Load wallet balance
  const loadWalletBalance = useCallback(async () => {
    if (!user) return;
    try {
      const walletData = await getWalletSummary();
      setWalletBalance(walletData.balance || 0);
    } catch (err) {
      console.error('Failed to load wallet:', err);
    }
  }, [user]);

  // Initial load
  useEffect(() => {
    loadListings();
    loadTopCreators();
    if (user) {
      loadMyAvatars();
      loadWalletBalance();
    }
  }, [loadListings, loadTopCreators, loadMyAvatars, loadWalletBalance, user]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status !== 'active') params.set('status', status);
    if (minPrice !== undefined) params.set('minPrice', minPrice.toString());
    if (maxPrice !== undefined) params.set('maxPrice', maxPrice.toString());
    if (sortBy !== 'created') params.set('sortBy', sortBy);
    if (sortOrder !== 'desc') params.set('sortOrder', sortOrder);
    setSearchParams(params, { replace: true });
  }, [search, status, minPrice, maxPrice, sortBy, sortOrder, setSearchParams]);

  // Handle purchase
  const handlePurchase = useCallback(async (listingId: string) => {
    if (!user) {
      setError('Please sign in to purchase');
      return;
    }

    setPurchaseTarget(listingId);
    setError(null);
    try {
      await purchaseAvatarListing(listingId);
      setSuccess('Avatar purchased successfully!');
      await loadListings();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Purchase failed');
    } finally {
      setPurchaseTarget(null);
    }
  }, [user, loadListings]);

  // Handle create listing
  const handleCreateListing = useCallback(async (
    avatarId: string,
    listing: {
      title: string;
      description?: string;
      priceCredits: number;
      sellerHandle?: string;
    }
  ) => {
    setCreating(true);
    setError(null);
    try {
      await createAvatarListing(avatarId, listing);
      setSuccess('Listing created successfully!');
      await Promise.all([loadListings(), loadMyAvatars()]);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to create listing');
    } finally {
      setCreating(false);
    }
  }, [loadListings, loadMyAvatars]);

  // Clear filters
  const clearFilters = useCallback(() => {
    setSearch('');
    setStatus('active');
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSortBy('created');
    setSortOrder('desc');
    setOffset(0);
  }, []);

  const hasActiveFilters = search || status !== 'active' || minPrice !== undefined || maxPrice !== undefined;

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/2 rounded-xl bg-slate-800/60" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-900/20 via-slate-900 to-pink-900/20 border-b border-slate-800">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzM3NDE1MSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20" />
        <div className="relative mx-auto max-w-7xl px-6 py-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
              <Store className="w-6 h-6 text-purple-300" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Avatar Marketplace</h1>
              <p className="text-slate-300">Discover and trade unique AI-generated avatars</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 mt-8">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-300">
                <span className="font-bold text-white">{total}</span> listings
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-slate-300">
                <span className="font-bold text-white">{topCreators.length}</span> top creators
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
            <X className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300 flex-1">{error}</p>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-300 flex-1">{success}</p>
            <button onClick={() => setSuccess(null)} className="text-emerald-400 hover:text-emerald-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Top Creators Section */}
        {topCreators.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-bold text-white">Top Creators</h2>
            </div>
            <TopCreatorsSection creators={topCreators} loading={loadingCreators} />
          </section>
        )}

        {/* Create Listing Form */}
        {user && (
          <section className="mb-12">
            <AvatarListingForm
              avatars={myAvatars}
              onCreateListing={handleCreateListing}
              creating={creating}
            />
          </section>
        )}

        {/* Filters and Search */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {/* Search */}
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search avatars... (Cmd/Ctrl+K)"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>

            {/* View Mode */}
            <div className="flex items-center rounded-xl bg-slate-800/50 border border-slate-700/50 overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors ${
                  viewMode === 'grid' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 transition-colors ${
                  viewMode === 'list' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>

            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                showFilters || hasActiveFilters
                  ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                  : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="px-2 py-0.5 bg-purple-500/30 rounded text-xs font-bold">
                  {[search, status !== 'active', minPrice, maxPrice].filter(Boolean).length}
                </span>
              )}
            </button>

            {/* Refresh */}
            <button
              onClick={loadListings}
              disabled={loadingListings}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loadingListings ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="p-6 bg-slate-900/50 border border-slate-700/50 rounded-xl mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="sold">Sold</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="all">All</option>
                  </select>
                </div>

                {/* Min Price */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Min Price</label>
                  <input
                    type="number"
                    value={minPrice || ''}
                    onChange={(e) => setMinPrice(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                    placeholder="Min"
                    className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                {/* Max Price */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Max Price</label>
                  <input
                    type="number"
                    value={maxPrice || ''}
                    onChange={(e) => setMaxPrice(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                    placeholder="Max"
                    className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Sort By</label>
                  <div className="flex gap-2">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="flex-1 px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    >
                      <option value="created">Date</option>
                      <option value="price">Price</option>
                      <option value="sales">Sales</option>
                    </select>
                    <button
                      onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                      className="px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-colors"
                    >
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </button>
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                  <button
                    onClick={clearFilters}
                    className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Listings Grid */}
        <section>
          {loadingListings ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-16">
              <Store className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Listings Found</h3>
              <p className="text-slate-400 mb-6">
                {hasActiveFilters
                  ? 'Try adjusting your filters'
                  : 'Be the first to list an avatar!'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 rounded-lg text-purple-300 font-semibold transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mb-6 text-sm text-slate-400">
                Showing {listings.length} of {total} listings
              </div>
              <div className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'grid-cols-1'
              }`}>
                {listings.map((listing) => (
                  <AvatarMarketplaceCard
                    key={listing.id}
                    listing={listing}
                    currentUserId={user?.id}
                    walletBalance={walletBalance}
                    isPurchasing={purchaseTarget === listing.id}
                    onPurchase={handlePurchase}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

