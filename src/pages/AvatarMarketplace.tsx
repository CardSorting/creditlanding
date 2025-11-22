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
  Store,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  getAvatarListings, 
  createAvatarListing, 
  purchaseAvatarListing,
  getTopCreators,
  getMarketStats,
  getMarketInsights,
  getFloorPrice,
  type AvatarListing,
  type CreatorStats,
  type MarketStats,
  type MarketInsights
} from '../services/avatarMarketplace';
import { getMyAvatars, type AvatarRequest } from '../services/avatarforge/avatarApiService';
import { getWalletSummary } from '../services/walletService';
import { AvatarMarketplaceCard } from '../components/avatarmarketplace/AvatarMarketplaceCard';
import { TopCreatorsSection } from '../components/avatarmarketplace/CreatorHighlight';
import { AvatarListingForm } from '../components/avatarmarketplace/AvatarListingForm';
import { AdvancedFilters, type AdvancedFilterOptions } from '../components/avatarmarketplace/AdvancedFilters';
import { MarketInsights as MarketInsightsComponent } from '../components/avatarmarketplace/MarketInsights';
import { ListingSkeleton } from '../components/common/ListingSkeleton';

export default function AvatarMarketplace() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // State
  const [listings, setListings] = useState<AvatarListing[]>([]);
  const [topCreators, setTopCreators] = useState<CreatorStats[]>([]);
  const [myAvatars, setMyAvatars] = useState<AvatarRequest[]>([]);
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);
  const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingCreators, setLoadingCreators] = useState(false);
  const [loadingMarketData, setLoadingMarketData] = useState(false);
  const [purchaseTarget, setPurchaseTarget] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [floorPrice, setFloorPrice] = useState<number | undefined>();

  // Filters
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [showMarketInsights, setShowMarketInsights] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState<'active' | 'paused' | 'sold' | 'cancelled' | 'all'>(
    (searchParams.get('status') as any) || 'active'
  );
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilterOptions>({
    minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!, 10) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!, 10) : undefined,
    sortBy: (searchParams.get('sortBy') as any) || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
    attributionType: searchParams.get('attributionType')?.split(',').filter(Boolean),
    originalCreatorOnly: searchParams.get('originalCreatorOnly') === 'true',
  });
  const [sortBy, setSortBy] = useState<'price' | 'created' | 'sales' | 'trending' | 'volume'>(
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
        minPrice: advancedFilters.minPrice,
        maxPrice: advancedFilters.maxPrice,
        search: search || undefined,
        sortBy: advancedFilters.sortBy || sortBy,
        sortOrder: advancedFilters.sortOrder || sortOrder,
        limit,
        offset,
        attributionType: advancedFilters.attributionType,
        originalCreatorOnly: advancedFilters.originalCreatorOnly,
      });
      setListings(result.listings);
      setTotal(result.total);

      // Update floor price based on current filters
      const floor = await getFloorPrice({
        minPrice: advancedFilters.minPrice,
        maxPrice: advancedFilters.maxPrice,
        attributionType: advancedFilters.attributionType?.[0],
      });
      setFloorPrice(floor);
    } catch (err: any) {
      setError(err?.message || 'Failed to load listings');
    } finally {
      setLoadingListings(false);
      setLoading(false);
    }
  }, [status, advancedFilters, search, sortBy, sortOrder, limit, offset, searchParams]);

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

  // Load market data
  const loadMarketData = useCallback(async () => {
    setLoadingMarketData(true);
    try {
      const [stats, insights] = await Promise.all([
        getMarketStats(),
        getMarketInsights(),
      ]);
      setMarketStats(stats);
      setMarketInsights(insights);
    } catch (err) {
      console.error('Failed to load market data:', err);
    } finally {
      setLoadingMarketData(false);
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
    loadMarketData();
    if (user) {
      loadMyAvatars();
      loadWalletBalance();
    }
  }, [loadListings, loadTopCreators, loadMarketData, loadMyAvatars, loadWalletBalance, user]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status !== 'active') params.set('status', status);
    if (advancedFilters.minPrice !== undefined) params.set('minPrice', advancedFilters.minPrice.toString());
    if (advancedFilters.maxPrice !== undefined) params.set('maxPrice', advancedFilters.maxPrice.toString());
    if (advancedFilters.sortBy) params.set('sortBy', advancedFilters.sortBy);
    if (advancedFilters.sortOrder) params.set('sortOrder', advancedFilters.sortOrder);
    if (advancedFilters.attributionType && advancedFilters.attributionType.length > 0) {
      params.set('attributionType', advancedFilters.attributionType.join(','));
    }
    if (advancedFilters.originalCreatorOnly) params.set('originalCreatorOnly', 'true');
    setSearchParams(params, { replace: true });
  }, [search, status, advancedFilters, setSearchParams]);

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
    setAdvancedFilters({});
    setSortBy('created');
    setSortOrder('desc');
    setOffset(0);
  }, []);

  const hasActiveFilters = 
    search || 
    status !== 'active' || 
    advancedFilters.minPrice !== undefined || 
    advancedFilters.maxPrice !== undefined ||
    (advancedFilters.attributionType && advancedFilters.attributionType.length > 0) ||
    advancedFilters.originalCreatorOnly;

  // Calculate price range from market stats
  const priceRange = marketStats 
    ? { min: marketStats.floorPrice || 0, max: marketStats.ceilingPrice || 100000 }
    : { min: 0, max: 100000 };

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
            {marketStats && (
              <>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm text-slate-300">
                    <span className="font-bold text-white">{marketStats.volume24h.toLocaleString()}</span> vol 24h
                  </span>
                </div>
                {marketStats.floorPrice > 0 && (
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-pink-400" />
                    <span className="text-sm text-slate-300">
                      Floor: <span className="font-bold text-white">{marketStats.floorPrice.toLocaleString()}</span>
                    </span>
                  </div>
                )}
              </>
            )}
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

        {/* Market Insights Dashboard */}
        {showMarketInsights && marketStats && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-white">Market Insights</h2>
              </div>
              <button
                onClick={() => setShowMarketInsights(!showMarketInsights)}
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                {showMarketInsights ? 'Hide' : 'Show'}
              </button>
            </div>
            <MarketInsightsComponent
              stats={marketStats}
              trending={marketInsights?.trending}
              loading={loadingMarketData}
            />
          </section>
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
                  {[
                    search, 
                    status !== 'active', 
                    advancedFilters.minPrice, 
                    advancedFilters.maxPrice,
                    advancedFilters.attributionType?.length,
                    advancedFilters.originalCreatorOnly
                  ].filter(Boolean).length}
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

          {/* Advanced Filters Panel */}
          {showFilters && (
            <div className="mb-6">
              <AdvancedFilters
                filters={advancedFilters}
                onFiltersChange={setAdvancedFilters}
                priceRange={priceRange}
                floorPrice={floorPrice}
                onClose={() => setShowFilters(false)}
              />
            </div>
          )}

          {/* Status Filter (Quick) */}
          <div className="mb-4">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <option value="active">Active Listings</option>
              <option value="paused">Paused</option>
              <option value="sold">Sold</option>
              <option value="cancelled">Cancelled</option>
              <option value="all">All</option>
            </select>
          </div>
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
                  className="px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 rounded-lg text-purple-300 font-semibold transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Clear All Filters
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

