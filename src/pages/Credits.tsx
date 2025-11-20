import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Gift,
  ShoppingBag,
  Store,
  History,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  Calendar,
  Zap,
  Award,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getWalletSummary,
  claimDailyCredits,
  WalletSummary,
} from '../services/marketplace';
import { CreditBalance } from '../components/CreditBalance';
import { CreditTransactionList } from '../components/CreditTransactionList';
import { CreditDisplayInline } from '../components/CreditDisplay';

interface StatusMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}

export default function Credits() {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [lastClaimTime, setLastClaimTime] = useState<Date | null>(null);
  const [canClaim, setCanClaim] = useState(true);

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      const walletData = await getWalletSummary();
      setWallet(walletData);
      
      // Check last claim time from transactions
      const lastClaim = walletData.transactions
        .filter(tx => tx.type === 'credit_grant')
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
      
      if (lastClaim) {
        const claimDate = new Date(lastClaim.created_at);
        setLastClaimTime(claimDate);
        const hoursSinceClaim = (Date.now() - claimDate.getTime()) / (1000 * 60 * 60);
        setCanClaim(hoursSinceClaim >= 24);
      }
    } catch (error: any) {
      setStatus({ type: 'error', text: error?.message || 'Failed to load wallet data' });
    } finally {
      setLoading(false);
    }
  };

  const handleClaimCredits = async () => {
    try {
      setClaiming(true);
      setStatus(null);
      await claimDailyCredits();
      await loadWalletData();
      setStatus({ 
        type: 'success', 
        text: 'Daily credits claimed successfully! Come back tomorrow for more.' 
      });
      setLastClaimTime(new Date());
      setCanClaim(false);
    } catch (error: any) {
      setStatus({ 
        type: 'error', 
        text: error?.message || 'Unable to claim credits. Please try again later.' 
      });
    } finally {
      setClaiming(false);
    }
  };

  const getTimeUntilNextClaim = () => {
    if (!lastClaimTime || canClaim) return null;
    
    const now = new Date();
    const nextClaim = new Date(lastClaimTime);
    nextClaim.setHours(nextClaim.getHours() + 24);
    
    const diff = nextClaim.getTime() - now.getTime();
    if (diff <= 0) {
      setCanClaim(true);
      return null;
    }
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  const calculateStats = () => {
    if (!wallet) return null;

    const totalEarned = wallet.transactions
      .filter(tx => tx.amount > 0)
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    const totalSpent = Math.abs(wallet.transactions
      .filter(tx => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0));
    
    const salesCount = wallet.transactions.filter(tx => tx.type === 'sale_credit').length;
    const purchaseCount = wallet.transactions.filter(tx => tx.type === 'purchase_debit').length;
    
    const recentTransactions = wallet.transactions.slice(0, 7);
    const recentEarned = recentTransactions
      .filter(tx => tx.amount > 0)
      .reduce((sum, tx) => sum + tx.amount, 0);
    const recentSpent = Math.abs(recentTransactions
      .filter(tx => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0));

    return {
      totalEarned,
      totalSpent,
      netBalance: totalEarned - totalSpent,
      salesCount,
      purchaseCount,
      listingCount: wallet.myListings.length,
      recentEarned,
      recentSpent,
    };
  };

  const stats = calculateStats();
  const timeUntilClaim = getTimeUntilNextClaim();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/3 rounded-xl bg-slate-800/60" />
            <div className="h-64 rounded-2xl bg-slate-900/60" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-xl bg-slate-900/60" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 py-16">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center justify-center rounded-lg bg-white/5 p-2 ring-1 ring-white/10 transition hover:bg-white/10"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
                  Credit Wallet
                </h1>
                <p className="mt-2 text-lg text-slate-300">
                  Manage your credits, view transactions, and claim daily rewards
                </p>
              </div>
            </div>
            <button
              onClick={loadWalletData}
              className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
              aria-label="Refresh wallet data"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>

          {/* Status Message */}
          {status && (
            <div
              className={`mb-6 flex items-center justify-between rounded-xl px-4 py-3 text-sm ring-1 ${
                status.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-100 ring-emerald-500/30'
                  : status.type === 'error'
                  ? 'bg-red-500/10 text-red-100 ring-red-500/30'
                  : 'bg-blue-500/10 text-blue-100 ring-blue-500/30'
              }`}
            >
              <span>{status.text}</span>
              <button onClick={() => setStatus(null)} aria-label="Dismiss">
                ✕
              </button>
            </div>
          )}

          {/* Main Credit Balance Card */}
          <div className="mb-8">
            <div className="max-w-md">
              <CreditBalance
                balance={wallet?.balance ?? 0}
                showClaimButton={true}
                onClaim={handleClaimCredits}
                isClaiming={claiming}
                size="lg"
                showLabel={true}
              />
            </div>
            
            {/* Claim Status */}
            {timeUntilClaim && (
              <div className="mt-4 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-200 ring-1 ring-amber-400/30">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Next claim available in {timeUntilClaim}</span>
                </div>
              </div>
            )}
            {canClaim && !timeUntilClaim && lastClaimTime && (
              <div className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  <span>Daily credits are ready to claim!</span>
                </div>
              </div>
            )}
          </div>

          {/* Statistics Grid */}
          {stats && (
            <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-900/70 p-4 ring-1 ring-white/10 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-400">Total Earned</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-300">
                      <CreditDisplayInline amount={stats.totalEarned} variant="positive" showIcon={false} />
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-500/20 p-3 ring-1 ring-emerald-400/30">
                    <TrendingUp className="h-5 w-5 text-emerald-300" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/70 p-4 ring-1 ring-white/10 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-400">Total Spent</div>
                    <div className="mt-1 text-2xl font-bold text-red-300">
                      <CreditDisplayInline amount={stats.totalSpent} variant="negative" showIcon={false} />
                    </div>
                  </div>
                  <div className="rounded-lg bg-red-500/20 p-3 ring-1 ring-red-400/30">
                    <TrendingDown className="h-5 w-5 text-red-300" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/70 p-4 ring-1 ring-white/10 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-400">Active Listings</div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {stats.listingCount}
                    </div>
                  </div>
                  <div className="rounded-lg bg-indigo-500/20 p-3 ring-1 ring-indigo-400/30">
                    <Store className="h-5 w-5 text-indigo-300" />
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/70 p-4 ring-1 ring-white/10 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-400">Total Sales</div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {stats.salesCount}
                    </div>
                  </div>
                  <div className="rounded-lg bg-fuchsia-500/20 p-3 ring-1 ring-fuchsia-400/30">
                    <ShoppingBag className="h-5 w-5 text-fuchsia-300" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Activity & Transactions */}
          <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
            {/* Transaction History */}
            <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History className="h-5 w-5 text-sky-300" />
                  <div>
                    <div className="text-sm text-slate-400">Transaction History</div>
                    <h3 className="text-xl font-semibold">Recent Activity</h3>
                  </div>
                </div>
                {wallet && wallet.transactions.length > 10 && (
                  <button
                    onClick={() => navigate('/marketplace')}
                    className="text-sm text-indigo-300 hover:text-indigo-200"
                  >
                    View All
                  </button>
                )}
              </div>
              <CreditTransactionList
                transactions={wallet?.transactions || []}
                maxItems={10}
                showEmptyState={true}
              />
            </div>

            {/* Quick Actions & Info */}
            <div className="space-y-4">
              {/* Quick Actions */}
              <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
                <div className="mb-4 flex items-center gap-3">
                  <Zap className="h-5 w-5 text-amber-300" />
                  <div>
                    <div className="text-sm text-slate-400">Quick Actions</div>
                    <h3 className="text-xl font-semibold">Get Credits</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleClaimCredits}
                    disabled={claiming || !canClaim}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-600 hover:to-fuchsia-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {claiming ? (
                      <>
                        <RefreshCw className="mr-2 inline h-4 w-4 animate-spin" />
                        Claiming...
                      </>
                    ) : (
                      <>
                        <Gift className="mr-2 inline h-4 w-4" />
                        Claim Daily Credits
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => navigate('/marketplace')}
                    className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
                  >
                    <Store className="mr-2 inline h-4 w-4" />
                    Browse Marketplace
                  </button>
                  <button
                    onClick={() => navigate('/designer')}
                    className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
                  >
                    <Sparkles className="mr-2 inline h-4 w-4" />
                    Create Designs
                  </button>
                </div>
              </div>

              {/* Your Listings */}
              {wallet && wallet.myListings.length > 0 && (
                <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
                  <div className="mb-4 flex items-center gap-3">
                    <Store className="h-5 w-5 text-indigo-300" />
                    <div>
                      <div className="text-sm text-slate-400">Your Listings</div>
                      <h3 className="text-xl font-semibold">Active Sales</h3>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {wallet.myListings.slice(0, 3).map((listing) => (
                      <div
                        key={listing.id}
                        className="rounded-lg bg-white/5 px-3 py-3 ring-1 ring-white/10"
                      >
                        <div className="font-semibold text-white">{listing.title}</div>
                        <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                          <span>
                            <CreditDisplayInline amount={listing.price_credits} showIcon={false} /> per sale
                          </span>
                          <span>{listing.total_sales} sold</span>
                        </div>
                      </div>
                    ))}
                    {wallet.myListings.length > 3 && (
                      <button
                        onClick={() => navigate('/marketplace')}
                        className="w-full rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10"
                      >
                        View all {wallet.myListings.length} listings
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Info Card */}
              <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 to-fuchsia-500/10 p-6 ring-1 ring-indigo-400/20 backdrop-blur">
                <div className="mb-3 flex items-center gap-2">
                  <Award className="h-5 w-5 text-indigo-300" />
                  <h4 className="font-semibold text-white">How Credits Work</h4>
                </div>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 text-indigo-300">•</span>
                    <span>Claim daily credits every 24 hours</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 text-indigo-300">•</span>
                    <span>Earn credits by selling your designs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 text-indigo-300">•</span>
                    <span>Spend credits to purchase designs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 text-indigo-300">•</span>
                    <span>All transactions are transparent and secure</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

