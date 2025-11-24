'use client';

'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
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
  Zap,
  Award,
  Search,
  ArrowUpRight,
  Coins,
  Clock,
  Target,
  BarChart3,
} from 'lucide-react';

import { useRouter } from 'next/navigation';
import { useWallet } from '../contexts/WalletContext';
import { useWalletOperations } from '../hooks/useWalletOperations';
import { CreditBalance } from '../components/CreditBalance';
import { CreditTransactionList } from '../components/CreditTransactionList';
import { CreditDisplayInline } from '../components/CreditDisplay';
import { WalletErrorCode } from '../services/wallet/errors';
import { isRateLimitError, shouldShowErrorToUser } from '../services/wallet/errorUtils';
import { SecurityService } from '../services/wallet/securityService';

interface StatusMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}

type TransactionFilter = 'all' | 'earned' | 'spent' | 'grants' | 'purchases' | 'sales';

export default function Credits() {
  const router = useRouter();
  
  // Use centralized wallet context (single source of truth)
  const { 
    wallet, 
    balance, 
    stats,
    isLoading, 
    isRefreshing,
    error,
    refreshWallet,
    lastUpdated,
    securityStatus,
  } = useWallet();
  
  // Use wallet operations hook (reduces boilerplate)
  const { 
    claimCredits, 
    isClaiming, 
    canClaim, 
    hoursUntilNextClaim,
    nextClaimTime,
    claimEligibility,
  } = useWalletOperations();
  
  // Local UI state
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [transactionFilter, setTransactionFilter] = useState<TransactionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync error state with context
  useEffect(() => {
    if (error) {
      setStatus({ 
        type: 'error', 
        text: error.message || 'An error occurred' 
      });
    }
  }, [error]);

  // Handle claim credits with centralized error handling and security awareness
  const handleClaimCredits = async () => {
    setStatus(null);
    
    // Check security status before claiming using centralized SecurityService
    const claimSecurityStatus = SecurityService.getSecurityStatus('claim', wallet?.balance?.toString());
    if (claimSecurityStatus && !claimSecurityStatus.isSecure) {
      setStatus({
        type: 'error',
        text: `Security check failed: ${claimSecurityStatus.warnings.join(', ')}. Please try again later.`
      });
      return;
    }
    
    const result = await claimCredits();
    
    if (result.success) {
      setStatus({ 
        type: 'success', 
        text: 'Daily credits claimed successfully! Come back tomorrow for more.' 
      });
    } else if (result.error) {
      // Use modern error utilities for better error handling
      if (shouldShowErrorToUser(result.error)) {
        if (isRateLimitError(result.error)) {
          // Show cooldown messages clearly with security context
          const rateLimitStatus = SecurityService.getSecurityStatus('claim', wallet?.balance?.toString())?.rateLimitStatus;
          if (rateLimitStatus) {
            const resetTime = new Date(rateLimitStatus.resetAt).toLocaleTimeString();
            setStatus({ 
              type: 'error', 
              text: `${result.error.message} Rate limit resets at ${resetTime}.` 
            });
          } else {
            setStatus({ 
              type: 'error', 
              text: result.error.message 
            });
          }
        } else {
          // Show other user-facing errors with security context if available
          let errorMessage = result.error.message || 'Unable to claim credits. Please try again later.';
          if (securityStatus && securityStatus.warnings.length > 0) {
            errorMessage += ` Security: ${securityStatus.warnings.join(', ')}.`;
          }
          setStatus({ 
            type: 'error', 
            text: errorMessage 
          });
        }
      } else {
        // Internal errors - show generic message
        setStatus({ 
          type: 'error', 
          text: 'An unexpected error occurred. Please try again later.' 
        });
      }
    }
  };

  // Calculate time until next claim from eligibility
  const getTimeUntilNextClaim = useCallback(() => {
    if (!nextClaimTime || canClaim) return null;
    
    const now = new Date();
    const diff = nextClaimTime.getTime() - now.getTime();
    
    if (diff <= 0) {
      return null;
    }
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return { hours, minutes, seconds, total: diff };
  }, [nextClaimTime, canClaim]);

  const filteredTransactions = useMemo(() => {
    if (!wallet) return [];
    
    let filtered = wallet.transactions;
    
    // Apply type filter using modern patterns
    if (transactionFilter !== 'all') {
      switch (transactionFilter) {
        case 'earned':
          filtered = filtered.filter(tx => tx.amount > 0);
          break;
        case 'spent':
          filtered = filtered.filter(tx => tx.amount < 0);
          break;
        case 'grants':
          filtered = filtered.filter(tx => tx.type === 'credit_grant');
          break;
        case 'purchases':
          filtered = filtered.filter(tx => tx.type === 'purchase_debit');
          break;
        case 'sales':
          filtered = filtered.filter(tx => tx.type === 'sale_credit');
          break;
      }
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(tx => 
        tx.description?.toLowerCase().includes(query) ||
        tx.type.toLowerCase().includes(query) ||
        tx.id.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [wallet, transactionFilter, searchQuery]);

  const timeUntilClaim = getTimeUntilNextClaim();

  // Animated countdown
  const [countdown, setCountdown] = useState(timeUntilClaim);
  useEffect(() => {
    const interval = setInterval(() => {
      const updated = getTimeUntilNextClaim();
      setCountdown(updated);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [getTimeUntilNextClaim]);

  const loading = isLoading || isRefreshing;

  if (loading && !wallet) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-14 w-1/3 rounded-xl bg-slate-800/60" />
            <div className="h-64 rounded-2xl bg-slate-900/60" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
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
        {/* Enhanced Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl animate-pulse-slow" />
        <div className="absolute right-10 top-40 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-16">
          {/* Enhanced Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex items-center justify-center rounded-lg bg-white/5 p-2 ring-1 ring-white/10 transition hover:bg-white/10 hover:scale-105"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 p-2 ring-1 ring-indigo-400/30">
                    <Coins className="h-6 w-6 text-indigo-300" />
                  </div>
                  <h1 className="text-4xl font-semibold leading-tight sm:text-5xl bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                    Credit Wallet
                  </h1>
                </div>
                <p className="mt-2 text-lg text-slate-300">
                  Manage your credits, view transactions, and claim daily rewards
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={refreshWallet}
                disabled={isRefreshing}
                className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Refresh wallet data"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* Enhanced Status Message */}
          {status && (
            <div
              className={`mb-6 flex items-center justify-between rounded-xl px-4 py-3 text-sm ring-1 animate-slideDown ${
                status.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-100 ring-emerald-500/30'
                  : status.type === 'error'
                  ? 'bg-red-500/10 text-red-100 ring-red-500/30'
                  : 'bg-blue-500/10 text-blue-100 ring-blue-500/30'
              }`}
            >
              <span>{status.text}</span>
              <button onClick={() => setStatus(null)} aria-label="Dismiss" className="hover:opacity-70">
                ✕
              </button>
            </div>
          )}

          {/* Enhanced Main Credit Balance Card */}
          <div className="mb-8">
            <div className="max-w-2xl">
              <CreditBalance
                balance={balance}
                showClaimButton={true}
                onClaim={handleClaimCredits}
                isClaiming={isClaiming}
                size="lg"
                showLabel={true}
              />
            </div>
            
            {/* Enhanced Claim Status with Progress */}
            {countdown && (
              <div className="mt-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-4 py-4 text-sm ring-1 ring-amber-400/30 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-amber-500/20 p-2 ring-1 ring-amber-400/30">
                      <Clock className="h-4 w-4 text-amber-300" />
                    </div>
                    <div>
                      <div className="font-semibold text-amber-200">Next claim available in</div>
                      <div className="text-lg font-bold text-amber-100">
                        {String(countdown.hours).padStart(2, '0')}:
                        {String(countdown.minutes).padStart(2, '0')}:
                        {String(countdown.seconds).padStart(2, '0')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-amber-300/70">Progress</div>
                    <div className="mt-1 h-2 w-24 rounded-full bg-amber-500/20 ring-1 ring-amber-400/30 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-1000"
                        style={{ width: `${((24 * 60 * 60 - countdown.total) / (24 * 60 * 60)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
            {canClaim && !countdown && claimEligibility.lastClaimTime && (
              <div className="mt-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-500/10 px-4 py-3 text-sm text-emerald-200 ring-1 ring-emerald-400/30 backdrop-blur-sm animate-pulse-slow">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  <span className="font-semibold">Daily credits are ready to claim!</span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Statistics Grid */}
          {stats && (
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 p-5 ring-1 ring-emerald-400/20 backdrop-blur-sm transition-all hover:ring-emerald-400/40 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-xs font-medium text-emerald-300/70 uppercase tracking-wide">Total Earned</div>
                    <div className="mt-2 text-3xl font-bold text-emerald-300">
                      <CreditDisplayInline amount={stats.totalEarned} variant="positive" showIcon={false} />
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {stats.grantCount} grants • {stats.salesCount} sales
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 p-3 ring-1 ring-emerald-400/30 group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-6 w-6 text-emerald-300" />
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-red-500/10 to-red-600/5 p-5 ring-1 ring-red-400/20 backdrop-blur-sm transition-all hover:ring-red-400/40 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-xs font-medium text-red-300/70 uppercase tracking-wide">Total Spent</div>
                    <div className="mt-2 text-3xl font-bold text-red-300">
                      <CreditDisplayInline amount={stats.totalSpent} variant="negative" showIcon={false} />
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {stats.purchaseCount} purchases
                    </div>
                  </div>
                  <div className="rounded-xl bg-red-500/20 p-3 ring-1 ring-red-400/30 group-hover:scale-110 transition-transform">
                    <TrendingDown className="h-6 w-6 text-red-300" />
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 p-5 ring-1 ring-indigo-400/20 backdrop-blur-sm transition-all hover:ring-indigo-400/40 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-xs font-medium text-indigo-300/70 uppercase tracking-wide">Total Sales</div>
                    <div className="mt-2 text-3xl font-bold text-white">
                      {stats.salesCount}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {stats.salesTotal > 0 && (
                        <span><CreditDisplayInline amount={stats.salesTotal} showIcon={false} /> earned</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl bg-indigo-500/20 p-3 ring-1 ring-indigo-400/30 group-hover:scale-110 transition-transform">
                    <Store className="h-6 w-6 text-indigo-300" />
                  </div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-fuchsia-500/10 to-fuchsia-600/5 p-5 ring-1 ring-fuchsia-400/20 backdrop-blur-sm transition-all hover:ring-fuchsia-400/40 hover:scale-[1.02]">
                <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/0 to-fuchsia-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-xs font-medium text-fuchsia-300/70 uppercase tracking-wide">Net Balance</div>
                    <div className="mt-2 text-3xl font-bold text-white">
                      <CreditDisplayInline amount={stats.netBalance} showIcon={false} />
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {stats.totalTransactions} transactions
                    </div>
                  </div>
                  <div className="rounded-xl bg-fuchsia-500/20 p-3 ring-1 ring-fuchsia-400/30 group-hover:scale-110 transition-transform">
                    <BarChart3 className="h-6 w-6 text-fuchsia-300" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Transaction Section */}
          <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
            {/* Transaction History with Filters */}
            <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur-sm">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-sky-500/20 p-2 ring-1 ring-sky-400/30">
                    <History className="h-5 w-5 text-sky-300" />
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Transaction History</div>
                    <h3 className="text-xl font-semibold">Recent Activity</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {wallet && wallet.transactions.length > 10 && (
                    <button
                      onClick={() => router.push('/marketplace')}
                      className="text-sm text-indigo-300 hover:text-indigo-200 transition flex items-center gap-1"
                    >
                      View All
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Search and Filter Bar */}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search transactions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-10 py-2 text-sm text-white placeholder-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400/50"
                  />
                </div>
                <div className="flex gap-2">
                  {(['all', 'earned', 'spent', 'grants', 'purchases', 'sales'] as TransactionFilter[]).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setTransactionFilter(filter)}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                        transactionFilter === filter
                          ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                          : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                      }`}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <CreditTransactionList
                transactions={filteredTransactions}
                maxItems={10}
                showEmptyState={true}
              />
            </div>

            {/* Enhanced Quick Actions & Info */}
            <div className="space-y-4">
              {/* Quick Actions */}
              <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-6 ring-1 ring-amber-400/20 backdrop-blur-sm">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-amber-500/20 p-2 ring-1 ring-amber-400/30">
                    <Zap className="h-5 w-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Quick Actions</div>
                    <h3 className="text-xl font-semibold">Get Credits</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleClaimCredits}
                    disabled={isClaiming || !canClaim}
                    className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-600 hover:to-fuchsia-600 hover:shadow-indigo-500/50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    {isClaiming ? (
                      <span className="relative flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Claiming...
                      </span>
                    ) : (
                      <span className="relative flex items-center justify-center gap-2">
                        <Gift className="h-4 w-4" />
                        Claim Daily Credits
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => router.push('/marketplace')}
                    className="group w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:scale-[1.02] flex items-center justify-center gap-2"
                  >
                    <Store className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    Browse Marketplace
                  </button>
                  <button
                    onClick={() => router.push('/designer')}
                    className="group w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:scale-[1.02] flex items-center justify-center gap-2"
                  >
                    <Sparkles className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    Create Designs
                  </button>
                </div>
              </div>

              {/* Quick Stats */}
              {stats && stats.salesCount > 0 && (
                <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-500/20 p-2 ring-1 ring-indigo-400/30">
                      <Store className="h-5 w-5 text-indigo-300" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-400">Sales Summary</div>
                      <h3 className="text-xl font-semibold">Your Activity</h3>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="group rounded-lg bg-white/5 px-3 py-3 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-indigo-400/30">
                      <div className="font-semibold text-white">{stats.salesCount} Total Sales</div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <CreditDisplayInline amount={stats.salesTotal} showIcon={false} />
                          <span>earned</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <ShoppingBag className="h-3 w-3" />
                          {stats.purchaseCount} purchases
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => router.push('/marketplace')}
                      className="w-full rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 flex items-center justify-center gap-1"
                    >
                      View Marketplace
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              {/* Enhanced Info Card */}
              <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 via-fuchsia-500/10 to-indigo-500/10 p-6 ring-1 ring-indigo-400/20 backdrop-blur-sm">
                <div className="mb-4 flex items-center gap-2">
                  <div className="rounded-lg bg-indigo-500/20 p-2 ring-1 ring-indigo-400/30">
                    <Award className="h-5 w-5 text-indigo-300" />
                  </div>
                  <h4 className="font-semibold text-white">How Credits Work</h4>
                </div>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-indigo-500/20 p-1">
                      <Target className="h-3 w-3 text-indigo-300" />
                    </div>
                    <span>Claim daily credits every 24 hours</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-emerald-500/20 p-1">
                      <TrendingUp className="h-3 w-3 text-emerald-300" />
                    </div>
                    <span>Earn credits by selling your designs</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-red-500/20 p-1">
                      <TrendingDown className="h-3 w-3 text-red-300" />
                    </div>
                    <span>Spend credits to purchase designs</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-sky-500/20 p-1">
                      <History className="h-3 w-3 text-sky-300" />
                    </div>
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
