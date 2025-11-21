import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  fetchMyCollection,
  fetchCollectionStats,
  DropOwnershipToken,
  CollectionStats,
} from '../services/drops';
import { ListingSkeleton } from '../components/ListingSkeleton';
import {
  RefreshCw,
  Sparkles,
  Package,
  TrendingUp,
  Filter,
  X,
  Trophy,
  Layers,
  ShoppingBag,
  Grid3x3,
  List,
  ArrowUpDown,
} from 'lucide-react';
import { DropCollectionCard } from '../components/drops/DropCollectionCard';
import { TransferTokenModal } from '../components/drops/TransferTokenModal';
import { ListForSaleModal } from '../components/drops/ListForSaleModal';

type RarityFilter = 'all' | 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
type SortOption = 'date-desc' | 'date-asc' | 'rarity-desc' | 'rarity-asc' | 'price-desc' | 'price-asc' | 'token-desc' | 'token-asc';
type ViewMode = 'grid' | 'list';

const DropCollection = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tokens, setTokens] = useState<DropOwnershipToken[]>([]);
  const [stats, setStats] = useState<CollectionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [collectionFilter, setCollectionFilter] = useState<string>('');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 24;
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<DropOwnershipToken | null>(null);

  const loadCollection = useCallback(async () => {
    if (!user?.id) return;

    try {
      const result = await fetchMyCollection({
        limit,
        offset,
        collectionName: collectionFilter || undefined,
        rarity: rarityFilter !== 'all' ? rarityFilter : undefined,
      });
      setTokens(result.tokens);
      setTotal(result.total);
    } catch (error) {
      console.error('Failed to load collection:', error);
    }
  }, [user?.id, offset, collectionFilter, rarityFilter]);

  const loadStats = useCallback(async () => {
    if (!user?.id) return;

    try {
      const statsData = await fetchCollectionStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, [user?.id]);

  const refreshCollection = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadCollection(), loadStats()]);
    } catch (error) {
      console.error('Failed to refresh collection:', error);
    } finally {
      setRefreshing(false);
    }
  }, [loadCollection, loadStats]);

  useEffect(() => {
    if (!user?.id) {
      navigate('/');
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([loadCollection(), loadStats()]);
      } catch (error) {
        console.error('Failed to load collection:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user?.id, navigate, loadCollection, loadStats]);

  // Reset offset when filters change
  useEffect(() => {
    setOffset(0);
    loadCollection();
  }, [collectionFilter, rarityFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLoadMore = useCallback(() => {
    setOffset((prev) => prev + limit);
  }, []);

  const rarityColors: Record<string, string> = {
    common: 'text-slate-400',
    uncommon: 'text-green-400',
    rare: 'text-blue-400',
    epic: 'text-purple-400',
    legendary: 'text-amber-400',
  };

  const rarityLabels: Record<string, string> = {
    common: 'Common',
    uncommon: 'Uncommon',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
  };

  const rarityOrder: Record<string, number> = {
    common: 1,
    uncommon: 2,
    rare: 3,
    epic: 4,
    legendary: 5,
  };

  // Get unique collection names from tokens
  const collections = Array.from(
    new Set(
      tokens
        .map((token) => token.listing.dropCollectionName)
        .filter((name): name is string => name !== null && name !== undefined)
    )
  );

  // Sort tokens based on sortBy option
  const sortedTokens = [...tokens].sort((a, b) => {
    switch (sortBy) {
      case 'date-desc':
        return new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime();
      case 'date-asc':
        return new Date(a.acquiredAt).getTime() - new Date(b.acquiredAt).getTime();
      case 'rarity-desc':
        const aRarity = rarityOrder[a.listing.dropRarity || 'common'] || 0;
        const bRarity = rarityOrder[b.listing.dropRarity || 'common'] || 0;
        return bRarity - aRarity;
      case 'rarity-asc':
        const aRarityAsc = rarityOrder[a.listing.dropRarity || 'common'] || 0;
        const bRarityAsc = rarityOrder[b.listing.dropRarity || 'common'] || 0;
        return aRarityAsc - bRarityAsc;
      case 'price-desc':
        return b.purchasePrice - a.purchasePrice;
      case 'price-asc':
        return a.purchasePrice - b.purchasePrice;
      case 'token-desc':
        return b.tokenNumber - a.tokenNumber;
      case 'token-asc':
        return a.tokenNumber - b.tokenNumber;
      default:
        return 0;
    }
  });

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Hero Header */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl animate-pulse" />
          <div className="absolute top-20 right-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-4 py-2 text-sm font-semibold text-amber-200 ring-1 ring-amber-400/30">
                <Package className="h-4 w-4" />
                NFT-Style Collection
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white via-amber-100 to-fuchsia-100 bg-clip-text text-transparent">
                My Drop Collection
              </h1>
              <p className="text-lg text-slate-300 max-w-2xl">
                View your owned drops in an NFT wallet-style collection. Each drop purchase creates a unique ownership token.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/drops/marketplace')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-green-400/30 hover:from-green-500/30 hover:to-emerald-500/30 transition-all"
              >
                <ShoppingBag className="h-4 w-4" />
                Secondary Market
              </button>
              <button
                onClick={refreshCollection}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-amber-500/20 p-3">
                    <Package className="h-5 w-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Total Tokens</p>
                    <p className="text-2xl font-bold text-white">{stats.totalTokens}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-fuchsia-500/20 p-3">
                    <Layers className="h-5 w-5 text-fuchsia-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Collections</p>
                    <p className="text-2xl font-bold text-white">{stats.totalCollections}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-500/20 p-3">
                    <Trophy className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Rarity Breakdown</p>
                    <div className="flex items-center gap-2 mt-1">
                      {Object.entries(stats.rarityBreakdown).slice(0, 3).map(([rarity, count]) => (
                        <span
                          key={rarity}
                          className={`text-xs font-semibold ${rarityColors[rarity] || 'text-slate-400'}`}
                        >
                          {rarityLabels[rarity] || rarity}: {count}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Filters and Controls */}
        <div className="mb-8 space-y-4">
          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-semibold text-slate-300">Filters:</span>
            </div>

            {/* Collection Filter */}
            {collections.length > 0 && (
              <select
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                className="rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              >
                <option value="">All Collections</option>
                {collections.map((collection) => (
                  <option key={collection} value={collection}>
                    {collection}
                  </option>
                ))}
              </select>
            )}

            {/* Rarity Filter */}
            <select
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value as RarityFilter)}
              className="rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              <option value="all">All Rarities</option>
              {Object.entries(rarityLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            {/* Clear Filters */}
            {(collectionFilter || rarityFilter !== 'all') && (
              <button
                onClick={() => {
                  setCollectionFilter('');
                  setRarityFilter('all');
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/80 transition-colors"
              >
                <X className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>

          {/* Sort and View Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-300">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="rarity-desc">Rarity: High to Low</option>
                <option value="rarity-asc">Rarity: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="token-desc">Token #: High to Low</option>
                <option value="token-asc">Token #: Low to High</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-300">View:</span>
              <div className="flex rounded-lg bg-slate-800/80 border border-white/10 p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'list'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Collection Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <ListingSkeleton key={i} />
            ))}
          </div>
        ) : tokens.length > 0 ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Showing {tokens.length} of {total} tokens
              </p>
            </div>
            <div className={viewMode === 'grid' 
              ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'space-y-4'
            }>
              {sortedTokens.map((token) => (
                <DropCollectionCard
                  key={token.id}
                  token={token}
                  onTransfer={() => {
                    setSelectedToken(token);
                    setTransferModalOpen(true);
                  }}
                  onListForSale={() => {
                    setSelectedToken(token);
                    setListModalOpen(true);
                  }}
                  onViewActivity={() => {
                    navigate(`/drops/collection/${token.id}`);
                  }}
                />
              ))}
            </div>

            {/* Load More */}
            {tokens.length < total && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-6 py-3 text-sm font-semibold text-white ring-1 ring-amber-400/30 hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all"
                >
                  <TrendingUp className="h-4 w-4" />
                  Load More
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-16 rounded-3xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl">
            <Sparkles className="mx-auto h-12 w-12 text-slate-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Drops Yet</h3>
            <p className="text-slate-400 mb-6">
              {collectionFilter || rarityFilter !== 'all'
                ? 'No drops match your filters. Try adjusting your filters.'
                : "You haven't purchased any drops yet. Start collecting exclusive limited releases!"}
            </p>
            <button
              onClick={() => navigate('/drops')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-6 py-3 text-sm font-semibold text-white ring-1 ring-amber-400/30 hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all"
            >
              Browse Drops
            </button>
          </div>
        )}
      </div>

      {/* Transfer Modal */}
      {selectedToken && (
        <TransferTokenModal
          tokenId={selectedToken.id}
          tokenTitle={selectedToken.listing.title}
          tokenNumber={selectedToken.tokenNumber}
          isOpen={transferModalOpen}
          onClose={() => {
            setTransferModalOpen(false);
            setSelectedToken(null);
          }}
          onSuccess={() => {
            refreshCollection();
          }}
        />
      )}

      {/* List for Sale Modal */}
      {selectedToken && (
        <ListForSaleModal
          tokenId={selectedToken.id}
          tokenTitle={selectedToken.listing.title}
          tokenNumber={selectedToken.tokenNumber}
          isOpen={listModalOpen}
          onClose={() => {
            setListModalOpen(false);
            setSelectedToken(null);
          }}
          onSuccess={() => {
            refreshCollection();
          }}
        />
      )}
    </div>
  );
};

export default DropCollection;

