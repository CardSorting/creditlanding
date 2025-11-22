import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchUpcomingDrops, fetchLiveDrops, DropListing } from '../services/drops';
import { getWalletSummary } from '../services/walletService';
import { usePurchaseListing } from '../hooks/usePurchaseListing';
import { DropHeroCard } from '../components/drops/DropHeroCard';
import { DropCard } from '../components/drops/DropCard';
import { ListingSkeleton } from '../components/common/ListingSkeleton';
import { RefreshCw, Clock, Zap, TrendingUp, Sparkles, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type DropTab = 'upcoming' | 'live';

const Drops = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<DropTab>('live');
  const [upcomingDrops, setUpcomingDrops] = useState<DropListing[]>([]);
  const [liveDrops, setLiveDrops] = useState<DropListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);

  const purchaseListing = usePurchaseListing(async () => {
    await refreshDrops();
  });

  const refreshDrops = useCallback(async () => {
    setRefreshing(true);
    try {
      const [upcoming, live] = await Promise.all([
        fetchUpcomingDrops({ limit: 50 }),
        fetchLiveDrops({ limit: 50 }),
      ]);
      setUpcomingDrops(upcoming);
      setLiveDrops(live);
    } catch (error) {
      console.error('Failed to refresh drops:', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const loadDrops = async () => {
      setLoading(true);
      try {
        const [, walletData] = await Promise.all([
          refreshDrops(),
          getWalletSummary().catch(() => null),
        ]);
        if (walletData) {
          setWalletBalance(walletData.balance || 0);
        }
      } catch (error) {
        console.error('Failed to load drops:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDrops();

    // Refresh drops every 30 seconds to update countdowns
    const interval = setInterval(refreshDrops, 30000);
    return () => clearInterval(interval);
  }, [refreshDrops]);

  const handlePurchase = useCallback(
    async (listingId: string) => {
      try {
        await purchaseListing.purchaseListing(listingId);
      } catch (error: any) {
        console.error('Purchase failed:', error);
        alert(error?.message || 'Purchase failed');
      }
    },
    [purchaseListing]
  );

  const currentDrops = activeTab === 'live' ? liveDrops : upcomingDrops;
  const hasDrops = currentDrops.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Hero Header with Animated Background */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl animate-pulse" />
          <div className="absolute top-20 right-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-0 left-1/2 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-4 py-2 text-sm font-semibold text-amber-200 ring-1 ring-amber-400/30">
                <Sparkles className="h-4 w-4" />
                Exclusive Limited Releases
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                Limited <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-fuchsia-400 to-indigo-400">Drops</span>
              </h1>
              <p className="text-xl text-slate-300 max-w-2xl leading-relaxed">
                Exclusive limited-edition releases with scheduled start times. Get them before they're gone.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {user && (
                <button
                  onClick={() => navigate('/drops/create')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:-translate-y-0.5 transition-all"
                >
                  <Plus className="h-4 w-4" />
                  Create Drop
                </button>
              )}
              <button
                onClick={refreshDrops}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Enhanced Tabs */}
          <div className="mt-8 flex gap-3 border-b border-white/10">
            <button
              onClick={() => setActiveTab('live')}
              className={`relative flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all ${
                activeTab === 'live'
                  ? 'text-amber-300'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {activeTab === 'live' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-fuchsia-400" />
              )}
              <Zap className={`h-5 w-5 ${activeTab === 'live' ? 'text-amber-400 animate-pulse' : ''}`} />
              Live Drops
              {liveDrops.length > 0 && (
                <span className={`ml-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  activeTab === 'live'
                    ? 'bg-amber-500/30 text-amber-200 ring-1 ring-amber-400/50'
                    : 'bg-slate-700/50 text-slate-400'
                }`}>
                  {liveDrops.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`relative flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all ${
                activeTab === 'upcoming'
                  ? 'text-indigo-300'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {activeTab === 'upcoming' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-400 to-blue-400" />
              )}
              <Clock className="h-5 w-5" />
              Upcoming
              {upcomingDrops.length > 0 && (
                <span className={`ml-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  activeTab === 'upcoming'
                    ? 'bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/50'
                    : 'bg-slate-700/50 text-slate-400'
                }`}>
                  {upcomingDrops.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <ListingSkeleton key={i} />
            ))}
          </div>
        ) : hasDrops ? (
          <>
            {/* Enhanced Stats Banner */}
            <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-transparent border border-amber-400/30 p-6 backdrop-blur-sm hover:border-amber-400/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-3 mb-3">
                  <div className="rounded-xl bg-amber-500/20 p-2">
                    <Zap className="h-6 w-6 text-amber-300" />
                  </div>
                  <span className="text-sm font-bold text-amber-200 uppercase tracking-wide">Live Now</span>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{liveDrops.length}</div>
                <div className="text-sm text-amber-200/70">Available for purchase</div>
              </div>
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/20 via-indigo-600/10 to-transparent border border-indigo-400/30 p-6 backdrop-blur-sm hover:border-indigo-400/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-3 mb-3">
                  <div className="rounded-xl bg-indigo-500/20 p-2">
                    <Clock className="h-6 w-6 text-indigo-300" />
                  </div>
                  <span className="text-sm font-bold text-indigo-200 uppercase tracking-wide">Upcoming</span>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{upcomingDrops.length}</div>
                <div className="text-sm text-indigo-200/70">Scheduled releases</div>
              </div>
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-fuchsia-500/20 via-fuchsia-600/10 to-transparent border border-fuchsia-400/30 p-6 backdrop-blur-sm hover:border-fuchsia-400/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-3 mb-3">
                  <div className="rounded-xl bg-fuchsia-500/20 p-2">
                    <TrendingUp className="h-6 w-6 text-fuchsia-300" />
                  </div>
                  <span className="text-sm font-bold text-fuchsia-200 uppercase tracking-wide">Total Drops</span>
                </div>
                <div className="text-4xl font-bold text-white mb-1">
                  {liveDrops.length + upcomingDrops.length}
                </div>
                <div className="text-sm text-fuchsia-200/70">All limited editions</div>
              </div>
            </div>

            {/* Hero Drop (First Live Drop) */}
            {activeTab === 'live' && liveDrops.length > 0 && (
              <div className="mb-12">
                <div className="mb-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Zap className="h-6 w-6 text-amber-400" />
                    Featured Drop
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                </div>
                <DropHeroCard
                  listing={liveDrops[0]}
                  onPurchase={handlePurchase}
                  disabled={
                    (liveDrops[0]?.seller_id === user?.id) ||
                    !!(liveDrops[0]?.purchased) ||
                    ((liveDrops[0]?.stock_available ?? null) !== null && (liveDrops[0]?.stock_available ?? 0) <= 0) ||
                    walletBalance < (liveDrops[0]?.price_credits ?? 0)
                  }
                  walletBalance={walletBalance}
                />
              </div>
            )}

            {/* Drops Grid */}
            {(activeTab === 'live' ? liveDrops.length > 1 : upcomingDrops.length > 0) && (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <h2 className="text-xl font-bold text-white">
                    {activeTab === 'live' ? 'All Live Drops' : 'All Upcoming Drops'}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {(activeTab === 'live' ? liveDrops.slice(1) : upcomingDrops).map((listing) => {
                const isOwner = listing.seller_id === user?.id;
                const alreadyBought = listing.purchased;
                const isOutOfStock =
                  listing.stock_available !== null &&
                  listing.stock_available !== undefined &&
                  listing.stock_available <= 0;
                const dropDisabled =
                  listing.is_drop &&
                  listing.dropInfo &&
                  !listing.dropInfo.canPurchase;
                const disabled =
                  isOwner ||
                  !!alreadyBought ||
                  isOutOfStock ||
                  dropDisabled ||
                  walletBalance < listing.price_credits;

                return (
                  <DropCard
                    key={listing.id}
                    listing={listing}
                    onPurchase={handlePurchase}
                    disabled={disabled}
                    walletBalance={walletBalance}
                  />
                );
              })}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="mt-16 rounded-3xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl">
            <div className="mx-auto max-w-md">
              <div className="relative mx-auto mb-8 h-32 w-32">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 animate-pulse blur-xl" />
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-indigo-500/20 to-blue-500/20 animate-pulse blur-lg" style={{ animationDelay: '0.5s' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  {activeTab === 'live' ? (
                    <Zap className="h-16 w-16 text-slate-500/50" />
                  ) : (
                    <Clock className="h-16 w-16 text-slate-500/50" />
                  )}
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">
                No {activeTab === 'live' ? 'live' : 'upcoming'} drops
              </h4>
              <p className="text-lg text-slate-400 leading-relaxed">
                {activeTab === 'live'
                  ? 'Check back soon for live limited-edition drops!'
                  : 'No upcoming drops scheduled. Stay tuned for future releases!'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Drops;

