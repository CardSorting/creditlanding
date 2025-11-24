'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Store, 
  TrendingUp, 
  Coins, 
  ShoppingBag, 
  Eye, 
  Pause, 
  Play, 
  Trash2,
  Plus,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Package,
  Activity,
  BarChart3,
  Zap,
  Share2,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { 
  CardMarketplaceListing, 
  getCardMarketplaceWalletSummary,
  updateMarketplaceListing,
  deleteMarketplaceListing
} from '../services/cardMarketplace';
import { CreditDisplayInline } from '../components/CreditDisplay';
import { StatusMessage } from '../components/common/StatusMessage';
import { SellerDropPromo } from '../components/drops/SellerDropPromo';

interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

export default function SellerDashboard() {
  const { user } = useAuth();
  const { wallet, balance, refreshWallet } = useWallet(); // Use centralized wallet context
  const router = useRouter();
  const [listings, setListings] = useState<CardMarketplaceListing[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [selectedListing, setSelectedListing] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch only marketplace-specific data (listings and purchases)
      // Balance and transactions come from WalletContext
      const marketplaceData = await getCardMarketplaceWalletSummary();
      setListings(marketplaceData.myListings || []);
      setPurchases(marketplaceData.purchases || []);
      // Refresh wallet context to ensure balance is up to date
      await refreshWallet();
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Failed to load dashboard' });
    } finally {
      setLoading(false);
    }
  }, [refreshWallet]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleListingAction = useCallback(async (listingId: string, action: string) => {
    try {
      setStatus(null);
      setSelectedListing(listingId);

      if (action === 'pause') {
        await updateMarketplaceListing(listingId, { status: 'paused' });
        setStatus({ type: 'success', text: 'Listing paused successfully' });
      } else if (action === 'resume') {
        await updateMarketplaceListing(listingId, { status: 'active' });
        setStatus({ type: 'success', text: 'Listing resumed successfully' });
      } else if (action === 'delete') {
        if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
          await deleteMarketplaceListing(listingId);
          setStatus({ type: 'success', text: 'Listing deleted successfully' });
        } else {
          setSelectedListing(null);
          return;
        }
      } else {
        throw new Error(`Unknown action: ${action}`);
      }

      setSelectedListing(null);
      await loadDashboard();
    } catch (error: any) {
      setSelectedListing(null);
      setStatus({ type: 'error', text: error?.message || `Failed to ${action} listing` });
    }
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/3 rounded-xl bg-slate-800/60" />
            <div className="grid gap-6 md:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-slate-900/60" />
              ))}
            </div>
            <div className="h-96 rounded-2xl bg-slate-900/60" />
          </div>
        </div>
      </div>
    );
  }

  // Use transactions from WalletContext, listings and purchases from marketplace data
  const transactions = wallet?.transactions || [];

  // Calculate stats
  const totalEarnings = transactions
    .filter(t => t.type === 'sale_credit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalSpent = transactions
    .filter(t => t.type === 'purchase_debit')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalSales = listings.reduce((sum, l) => sum + l.total_sales, 0);
  const activeListings = listings.filter(l => l.status === 'active').length;
  const pausedListings = listings.filter(l => l.status === 'paused').length;
  const soldOutListings = listings.filter(l => l.status === 'sold_out').length;

  // Recent sales (last 7 days)
  const recentSales = purchases.slice(0, 5);
  
  // Recent earnings transactions
  const recentEarnings = transactions
    .filter(t => t.type === 'sale_credit')
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/5 bg-gradient-to-br from-slate-900/80 via-slate-950 to-slate-950 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-transparent to-fuchsia-900/20" />
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />
        
        <div className="relative mx-auto max-w-7xl px-6 py-12">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-200 uppercase tracking-wider ring-1 ring-indigo-400/30">
                <Store className="h-3.5 w-3.5" />
                Seller Dashboard
              </div>
              <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
                Welcome back, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-indigo-300">
                  {user?.username || 'Seller'}
                </span>
              </h1>
              <p className="text-lg text-slate-300 max-w-2xl">
                Manage your listings, track sales, and monitor your earnings in one place
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => router.push('/marketplace')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-all"
              >
                <Eye className="h-4 w-4" />
                View Marketplace
              </button>
              <button
                onClick={() => router.push('/marketplace#create-listing')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-600 hover:to-fuchsia-600 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
              >
                <Plus className="h-4 w-4" />
                Create Listing
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {status && (
          <div className="mb-6">
            <StatusMessage
              type={status.type}
              text={status.text}
              onDismiss={() => setStatus(null)}
            />
          </div>
        )}

        {/* Stats Overview */}
        <div className="mb-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Overview</h2>
            <p className="text-sm text-slate-400">Key metrics at a glance</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Earnings"
            value={totalEarnings}
            icon={<Coins className="h-5 w-5" />}
            subtitle={`${balance} credits available`}
            trend={recentEarnings.length > 0 ? 'up' : undefined}
            trendValue={recentEarnings.length}
            color="indigo"
          />
          <StatCard
            title="Total Sales"
            value={totalSales}
            icon={<ShoppingBag className="h-5 w-5" />}
            subtitle={`${listings.length} listings`}
            trend={totalSales > 0 ? 'up' : undefined}
            color="emerald"
          />
          <StatCard
            title="Active Listings"
            value={activeListings}
            icon={<Store className="h-5 w-5" />}
            subtitle={`${pausedListings} paused, ${soldOutListings} sold out`}
            color="amber"
          />
          <StatCard
            title="Credits Spent"
            value={totalSpent}
            icon={<TrendingUp className="h-5 w-5" />}
            subtitle="On purchases"
            trend="down"
            color="fuchsia"
          />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Listings Management */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-8 ring-1 ring-white/10">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-white">Your Listings</h2>
                  <p className="text-sm text-slate-400">
                    Manage and monitor your marketplace listings
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {user?.id && (
                    <Link
                      href={`/drops/seller/${user.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-5 py-2.5 text-sm font-bold text-amber-200 ring-2 ring-amber-400/50 hover:from-amber-500/30 hover:to-fuchsia-500/30 hover:ring-amber-400/70 transition-all shadow-lg shadow-amber-500/20"
                    >
                      <Zap className="h-4 w-4" />
                      View Drops Page
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                <button
                  onClick={() => router.push('/marketplace#create-listing')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 px-5 py-2.5 text-sm font-bold text-indigo-200 ring-2 ring-indigo-400/50 hover:bg-indigo-500/30 hover:ring-indigo-400/70 transition-all shadow-lg shadow-indigo-500/20"
                >
                  <Plus className="h-4 w-4" />
                  New Listing
                </button>
                </div>
              </div>

              {listings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-950/50 p-16 text-center">
                  <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-indigo-500/10 flex items-center justify-center ring-2 ring-indigo-400/20">
                    <Store className="h-10 w-10 text-indigo-300" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No listings yet</h3>
                  <p className="text-base text-slate-400 mb-8 max-w-md mx-auto">
                    Create your first listing to start selling design sets and earning credits
                  </p>
                  <button
                    onClick={() => router.push('/marketplace#create-listing')}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-600 hover:to-fuchsia-600 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    Create First Listing
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {listings.map((listing) => (
                    <ListingRow
                      key={listing.id}
                      listing={listing}
                      onAction={handleListingAction}
                      isSelected={selectedListing === listing.id}
                      onSelect={setSelectedListing}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Sales Analytics */}
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-8 ring-1 ring-white/10">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-white">Sales Analytics</h2>
                  <p className="text-sm text-slate-400">
                    Track your sales performance and trends
                  </p>
                </div>
                <button
                  onClick={loadDashboard}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 ring-1 ring-white/10 hover:bg-white/10 transition-all"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-6 ring-2 ring-emerald-400/20 hover:ring-emerald-400/40 transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="rounded-xl bg-emerald-500/20 p-3 ring-2 ring-emerald-400/30">
                      <BarChart3 className="h-6 w-6 text-emerald-300" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Best Performing</div>
                      <div className="text-xl font-bold text-white line-clamp-1">
                        {listings.length > 0
                          ? listings.reduce((best, l) =>
                              l.total_sales > best.total_sales ? l : best
                            ).title
                          : 'N/A'}
                      </div>
                    </div>
                  </div>
                  {listings.length > 0 && (
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                      <ShoppingBag className="h-4 w-4" />
                      {listings.reduce((best, l) =>
                        l.total_sales > best.total_sales ? l : best
                      ).total_sales} total sales
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-500/5 p-6 ring-2 ring-amber-400/20 hover:ring-amber-400/40 transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="rounded-xl bg-amber-500/20 p-3 ring-2 ring-amber-400/30">
                      <TrendingUp className="h-6 w-6 text-amber-300" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Average Price</div>
                      <div className="text-xl font-bold text-white">
                        {listings.length > 0
                          ? Math.round(
                              listings.reduce((sum, l) => sum + l.price_credits, 0) /
                                listings.length
                            )
                          : 0}{' '}
                        <span className="text-sm font-normal text-slate-400">credits</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    Across {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Sales */}
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-6 ring-1 ring-white/10">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/5">
                <div className="rounded-xl bg-emerald-500/10 p-2.5 ring-1 ring-emerald-400/30">
                  <Activity className="h-5 w-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Recent Sales</h3>
                  <p className="text-xs text-slate-400 font-medium">Last 5 purchases</p>
                </div>
              </div>

              {recentSales.length === 0 ? (
                <div className="rounded-xl bg-white/5 p-6 text-sm text-slate-400 text-center border border-dashed border-white/10">
                  <ShoppingBag className="mx-auto h-8 w-8 text-slate-500 mb-2" />
                  No recent sales
                </div>
              ) : (
                <div className="space-y-3">
                  {recentSales.map((purchase) => (
                    <div
                      key={purchase.id}
                      className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-base font-bold text-white">
                          <CreditDisplayInline amount={purchase.credits_spent} showIcon={false} /> credits
                        </div>
                        <div className="text-xs font-medium text-slate-400">
                          {new Date(purchase.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 font-medium">
                        Listing #{purchase.listing_id.slice(0, 8)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Earnings */}
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-6 ring-1 ring-white/10">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/5">
                <div className="rounded-xl bg-indigo-500/10 p-2.5 ring-1 ring-indigo-400/30">
                  <DollarSign className="h-5 w-5 text-indigo-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Recent Earnings</h3>
                  <p className="text-xs text-slate-400 font-medium">From sales</p>
                </div>
              </div>

              {recentEarnings.length === 0 ? (
                <div className="rounded-xl bg-white/5 p-6 text-sm text-slate-400 text-center border border-dashed border-white/10">
                  <Coins className="mx-auto h-8 w-8 text-slate-500 mb-2" />
                  No earnings yet
                </div>
              ) : (
                <div className="space-y-3">
                  {recentEarnings.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-base font-bold text-emerald-300">
                          +<CreditDisplayInline amount={transaction.amount} showIcon={false} /> credits
                        </div>
                        <div className="text-xs font-medium text-slate-400">
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 font-medium">
                        {transaction.description || 'Sale credit'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Drop Promotion */}
            {user?.id && (() => {
              const drops = listings.filter(l => l.is_drop === true);
              // Enrich drops with dropInfo if not already present
              const enrichedDrops = drops.map(listing => {
                if (listing.dropInfo) return listing;
                // Calculate dropInfo client-side if not provided
                const dropStartTime = listing.drop_start_time ? new Date(listing.drop_start_time) : null;
                const dropEndTime = listing.drop_end_time ? new Date(listing.drop_end_time) : null;
                const now = new Date();
                let dropStatus: 'upcoming' | 'live' | 'ended' | null = null;
                
                if (dropStartTime) {
                  if (dropEndTime && now > dropEndTime) {
                    dropStatus = 'ended';
                  } else if (now >= dropStartTime) {
                    dropStatus = 'live';
                  } else {
                    dropStatus = 'upcoming';
                  }
                }
                
                return {
                  ...listing,
                  dropInfo: {
                    isDrop: true,
                    dropStartTime: dropStartTime?.toISOString() || null,
                    dropEndTime: dropEndTime?.toISOString() || null,
                    dropStatus,
                    dropTeaser: listing.drop_teaser || null,
                    stockLimit: listing.stock_limit || null,
                    stockAvailable: listing.stock_available || null,
                    timeUntilStart: dropStartTime && dropStatus === 'upcoming' 
                      ? Math.max(0, dropStartTime.getTime() - now.getTime())
                      : null,
                    timeUntilEnd: dropEndTime && dropStatus === 'live'
                      ? Math.max(0, dropEndTime.getTime() - now.getTime())
                      : null,
                    isLive: dropStatus === 'live',
                    canPurchase: dropStatus === 'live' && (listing.stock_available === null || (listing.stock_available || 0) > 0),
                  },
                };
              });
              const liveDrops = enrichedDrops.filter(d => d.dropInfo?.dropStatus === 'live');
              return drops.length > 0 ? (
                <div className="mb-6">
                  <SellerDropPromo
                    sellerId={user.id}
                    sellerHandle={user.username || undefined}
                    dropCount={drops.length}
                    liveDropCount={liveDrops.length}
                  />
                </div>
              ) : null;
            })()}

            {/* Quick Actions */}
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-6 ring-1 ring-white/10">
              <h3 className="text-xl font-bold text-white mb-6 pb-4 border-b border-white/5">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/marketplace#create-listing')}
                  className="w-full flex items-center gap-3 rounded-xl bg-indigo-500/10 px-5 py-3.5 text-sm font-bold text-indigo-200 ring-2 ring-indigo-400/50 hover:bg-indigo-500/20 hover:ring-indigo-400/70 transition-all shadow-lg shadow-indigo-500/20"
                >
                  <Plus className="h-4 w-4" />
                  Create New Listing
                </button>
                <button
                  onClick={() => router.push('/marketplace')}
                  className="w-full flex items-center gap-3 rounded-xl bg-white/5 px-5 py-3.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20 transition-all"
                >
                  <Eye className="h-4 w-4" />
                  Browse Marketplace
                </button>
                <button
                  onClick={() => router.push('/credits')}
                  className="w-full flex items-center gap-3 rounded-xl bg-white/5 px-5 py-3.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20 transition-all"
                >
                  <Coins className="h-4 w-4" />
                  View Wallet
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  subtitle?: string;
  trend?: 'up' | 'down';
  trendValue?: number;
  color?: 'indigo' | 'emerald' | 'amber' | 'fuchsia';
}

function StatCard({ title, value, icon, subtitle, trend, trendValue, color = 'indigo' }: StatCardProps) {
  const colorClasses = {
    indigo: 'bg-indigo-500/10 text-indigo-300 ring-indigo-400/30',
    emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/30',
    amber: 'bg-amber-500/10 text-amber-300 ring-amber-400/30',
    fuchsia: 'bg-fuchsia-500/10 text-fuchsia-300 ring-fuchsia-400/30',
  };


  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-sm p-6 ring-1 ring-white/10 hover:ring-white/20 transition-all group">
      <div className="flex items-center justify-between mb-5">
        <div className={`rounded-xl p-3 ring-2 transition-all group-hover:scale-110 ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
            trend === 'up' 
              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40' 
              : 'bg-slate-500/20 text-slate-400 ring-1 ring-slate-400/40'
          }`}>
            {trend === 'up' ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {trendValue !== undefined && trendValue}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <div className="text-4xl font-bold text-white tracking-tight">{value.toLocaleString()}</div>
        <div className="text-sm font-semibold text-slate-300 uppercase tracking-wide">{title}</div>
      </div>
      {subtitle && (
        <div className="text-xs text-slate-500 mt-3 pt-3 border-t border-white/5 font-medium">{subtitle}</div>
      )}
    </div>
  );
}

interface ListingRowProps {
  listing: CardMarketplaceListing;
  onAction: (listingId: string, action: string) => void;
  isSelected: boolean;
  onSelect: (listingId: string | null) => void;
}

function ListingRow({ listing, onAction }: ListingRowProps) {
  const statusColors = {
    active: 'bg-emerald-500/20 text-emerald-200 ring-2 ring-emerald-400/50',
    paused: 'bg-amber-500/20 text-amber-200 ring-2 ring-amber-400/50',
    sold_out: 'bg-slate-500/20 text-slate-200 ring-2 ring-slate-400/50',
  };

  const hasStockLimit = listing.stock_limit !== null && listing.stock_limit !== undefined;
  const stockInfo = hasStockLimit
    ? `${listing.stock_available || 0} / ${listing.stock_limit}`
    : 'Unlimited';

  const isDrop = listing.is_drop === true;
  const dropStatus = listing.dropInfo?.dropStatus;

  return (
    <div className={`rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 transition-all group ${
      isDrop ? 'ring-amber-400/30 hover:ring-amber-400/50' : 'ring-white/10 hover:ring-white/20'
    } ${isDrop ? 'hover:bg-amber-500/5' : 'hover:bg-white/10'}`}>
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <h4 className="text-xl font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
              {listing.title}
            </h4>
            {isDrop && (
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ring-2 shrink-0 flex items-center gap-1.5 ${
                dropStatus === 'live' ? 'bg-amber-500/20 text-amber-200 ring-amber-400/50 animate-pulse' :
                dropStatus === 'upcoming' ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-400/50' :
                'bg-slate-500/20 text-slate-200 ring-slate-400/50'
              }`}>
                <Zap className="h-3 w-3" />
                {dropStatus === 'live' ? 'LIVE DROP' : dropStatus === 'upcoming' ? 'UPCOMING' : 'ENDED'}
              </span>
            )}
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ring-2 shrink-0 ${statusColors[listing.status]}`}>
              {listing.status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-sm text-slate-400 line-clamp-2 mb-4 leading-relaxed">
            {listing.description || 'No description provided'}
          </p>
          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/5">
            <div className="flex items-center gap-2 text-sm">
              <div className="rounded-lg bg-indigo-500/10 p-1.5 ring-1 ring-indigo-400/30">
                <Coins className="h-4 w-4 text-indigo-300" />
              </div>
              <div>
                <div className="font-bold text-white">{listing.price_credits}</div>
                <div className="text-xs text-slate-500">credits</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="rounded-lg bg-emerald-500/10 p-1.5 ring-1 ring-emerald-400/30">
                <ShoppingBag className="h-4 w-4 text-emerald-300" />
              </div>
              <div>
                <div className="font-bold text-white">{listing.total_sales}</div>
                <div className="text-xs text-slate-500">sales</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="rounded-lg bg-amber-500/10 p-1.5 ring-1 ring-amber-400/30">
                <Package className="h-4 w-4 text-amber-300" />
              </div>
              <div>
                <div className="font-bold text-white">{stockInfo}</div>
                <div className="text-xs text-slate-500">stock</div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isDrop && (
            <Link
              href={`/drops/seller/${listing.seller_id}`}
              target="_blank"
              className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300 ring-2 ring-amber-400/30 hover:bg-amber-500/20 hover:ring-amber-400/50 transition-all"
              title="View on drops page"
            >
              <Share2 className="h-4 w-4" />
            </Link>
          )}
          {listing.status === 'active' ? (
            <button
              onClick={() => onAction(listing.id, 'pause')}
              className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300 ring-2 ring-amber-400/30 hover:bg-amber-500/20 hover:ring-amber-400/50 transition-all"
              title="Pause listing"
            >
              <Pause className="h-4 w-4" />
            </button>
          ) : listing.status === 'paused' ? (
            <button
              onClick={() => onAction(listing.id, 'resume')}
              className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-300 ring-2 ring-emerald-400/30 hover:bg-emerald-500/20 hover:ring-emerald-400/50 transition-all"
              title="Resume listing"
            >
              <Play className="h-4 w-4" />
            </button>
          ) : null}
          <button
            onClick={() => onAction(listing.id, 'delete')}
            className="rounded-xl bg-red-500/10 p-2.5 text-red-300 ring-2 ring-red-400/30 hover:bg-red-500/20 hover:ring-red-400/50 transition-all"
            title="Delete listing"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

