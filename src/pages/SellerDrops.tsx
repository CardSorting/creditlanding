'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { fetchSellerDrops, DropListing } from '../services/drops';
import { usePurchaseListing } from '../hooks/usePurchaseListing';
import { DropHeroCard } from '../components/drops/DropHeroCard';
import { DropCard } from '../components/drops/DropCard';
import { ListingSkeleton } from '../components/common/ListingSkeleton';
import { 
  Clock, 
  Zap, 
  TrendingUp, 
  Share2, 
  Copy, 
  Check, 
  Calendar,
  Sparkles,
  ArrowLeft,
  ExternalLink
} from 'lucide-react';

type DropStatusFilter = 'all' | 'upcoming' | 'live' | 'ended';

interface SellerDropsProps {
  sellerId?: string;
}

const SellerDrops = ({ sellerId: sellerIdProp }: SellerDropsProps = {}) => {
  // Support both Next.js props and React Router params
  const sellerId = sellerIdProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('sellerId') : null) || '';
  const router = useRouter();
  const { user } = useAuth();
  const { balance: walletBalance, refreshWallet } = useWallet();
  const [drops, setDrops] = useState<DropListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<DropStatusFilter>('all');
  const [copied, setCopied] = useState(false);

  const purchaseListing = usePurchaseListing(async () => {
    await loadDrops();
    await refreshWallet(); // Refresh wallet after purchase
  });

  const loadDrops = useCallback(async () => {
    if (!sellerId) return;
    
    setLoading(true);
    try {
      const dropsData = await fetchSellerDrops(sellerId, { 
        status: statusFilter === 'all' ? undefined : statusFilter 
      });
      setDrops(dropsData);
    } catch (error) {
      console.error('Failed to load seller drops:', error);
    } finally {
      setLoading(false);
    }
  }, [sellerId, statusFilter]);

  useEffect(() => {
    loadDrops();
  }, [loadDrops]);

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

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${sellerId}'s Limited Drops`,
          text: `Check out exclusive limited drops from ${sellerId}`,
          url,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [sellerId]);

  const copyLink = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  // Categorize drops (already filtered for uniqueness by fetchSellerDrops)
  // Each drop represents a unique mint/release (one per design_set_id)
  const upcomingDrops = drops.filter(d => {
    const status = d.dropInfo?.dropStatus || d.drop_status;
    return status === 'upcoming';
  });
  const liveDrops = drops.filter(d => {
    const status = d.dropInfo?.dropStatus || d.drop_status;
    return status === 'live';
  });
  const endedDrops = drops.filter(d => {
    const status = d.dropInfo?.dropStatus || d.drop_status;
    return status === 'ended';
  });

  const filteredDrops = statusFilter === 'all' 
    ? drops 
    : statusFilter === 'upcoming' 
    ? upcomingDrops 
    : statusFilter === 'live' 
    ? liveDrops 
    : endedDrops;

  const isOwnPage = sellerId === user?.id;
  const sellerHandle = drops[0]?.seller_handle || sellerId || 'Seller';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Hero Header */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl animate-pulse" />
          <div className="absolute top-20 right-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-16">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="mb-6 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-4 py-2 text-sm font-semibold text-amber-200 ring-1 ring-amber-400/30">
                <Sparkles className="h-4 w-4" />
                Seller Drop Collection
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-fuchsia-400 to-indigo-400">
                  {sellerHandle}
                </span>
                <br />
                <span className="text-3xl lg:text-4xl text-slate-300">Limited Drops</span>
              </h1>
              <p className="text-xl text-slate-300 max-w-2xl leading-relaxed">
                Exclusive limited-edition drops from {sellerHandle}. Each drop is unique - like NFT mints, only one release per design set. Get them before they're gone.
              </p>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-400" />
                  <span className="text-lg font-bold text-white">{liveDrops.length}</span>
                  <span className="text-slate-400">Live</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-indigo-400" />
                  <span className="text-lg font-bold text-white">{upcomingDrops.length}</span>
                  <span className="text-slate-400">Upcoming</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-fuchsia-400" />
                  <span className="text-lg font-bold text-white">{drops.length}</span>
                  <span className="text-slate-400">Total Drops</span>
                </div>
              </div>
            </div>

            {/* Share Buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 transition-all hover:scale-105"
              >
                <Share2 className="h-4 w-4" />
                Share Page
              </button>
              <button
                onClick={copyLink}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-all"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Link
                  </>
                )}
              </button>
              {isOwnPage && (
                <Link
                  href="/seller"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/30 transition-all"
                >
                  <ExternalLink className="h-4 w-4" />
                  Manage Drops
                </Link>
              )}
            </div>
          </div>

          {/* Status Filter Tabs */}
          <div className="mt-8 flex gap-3 border-b border-white/10">
            {(['all', 'live', 'upcoming', 'ended'] as DropStatusFilter[]).map((filter) => {
              const count = filter === 'all' ? drops.length 
                : filter === 'live' ? liveDrops.length
                : filter === 'upcoming' ? upcomingDrops.length
                : endedDrops.length;
              
              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`relative flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all capitalize ${
                    statusFilter === filter
                      ? (filter === 'live' ? 'text-amber-300'
                      : filter === 'upcoming' ? 'text-indigo-300'
                      : filter === 'ended' ? 'text-slate-400'
                      : 'text-white')
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {statusFilter === filter && (
                    <span className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                      filter === 'live' ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400'
                      : filter === 'upcoming' ? 'bg-gradient-to-r from-indigo-400 to-blue-400'
                      : filter === 'ended' ? 'bg-slate-500'
                      : 'bg-gradient-to-r from-white to-slate-400'
                    }`} />
                  )}
                  {filter === 'live' && <Zap className="h-5 w-5" />}
                  {filter === 'upcoming' && <Clock className="h-5 w-5" />}
                  {filter === 'ended' && <Calendar className="h-5 w-5" />}
                  {filter === 'all' && <TrendingUp className="h-5 w-5" />}
                  {filter}
                  {count > 0 && (
                    <span className={`ml-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      statusFilter === filter
                        ? (filter === 'live' 
                          ? 'bg-amber-500/30 text-amber-200 ring-1 ring-amber-400/50'
                          : filter === 'upcoming' 
                          ? 'bg-indigo-500/30 text-indigo-200 ring-1 ring-indigo-400/50'
                          : filter === 'ended'
                          ? 'bg-slate-500/30 text-slate-200 ring-1 ring-slate-400/50'
                          : 'bg-white/20 text-white ring-1 ring-white/30')
                        : 'bg-slate-700/50 text-slate-400'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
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
        ) : filteredDrops.length > 0 ? (
          <>
            {/* Featured Drop (First Live Drop) */}
            {statusFilter === 'all' && liveDrops.length > 0 && (
              <div className="mb-12">
                <div className="mb-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Zap className="h-6 w-6 text-amber-400" />
                    Featured Live Drop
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
            {(statusFilter === 'all' && liveDrops.length > 1) || (statusFilter !== 'all' && filteredDrops.length > 0) ? (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <h2 className="text-xl font-bold text-white">
                    {statusFilter === 'all' ? 'All Drops' : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Drops`}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {(statusFilter === 'all' ? liveDrops.slice(1).concat(upcomingDrops, endedDrops) : filteredDrops).map((listing) => {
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
            ) : null}
          </>
        ) : (
          <div className="mt-16 rounded-3xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl">
            <div className="mx-auto max-w-md">
              <div className="relative mx-auto mb-8 h-32 w-32">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 animate-pulse blur-xl" />
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-indigo-500/20 to-blue-500/20 animate-pulse blur-lg" style={{ animationDelay: '0.5s' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="h-16 w-16 text-slate-500/50" />
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">
                No {statusFilter === 'all' ? '' : statusFilter} drops
              </h4>
              <p className="text-lg text-slate-400 leading-relaxed">
                {statusFilter === 'all' 
                  ? `${sellerHandle} hasn't created any drops yet.`
                  : `${sellerHandle} doesn't have any ${statusFilter} drops at the moment.`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerDrops;

