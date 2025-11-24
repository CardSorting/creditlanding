'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { useRouter } from 'next/navigation';
import {
  fetchActiveListings,
  purchaseSecondaryListing,
  SecondaryListing,
} from '../services/drops';
import { ListingSkeleton } from '../components/common/ListingSkeleton';
import {
  RefreshCw,
  ShoppingBag,
  Filter,
  X,
  Coins,
  Hash,
  TrendingUp,
  Package,
} from 'lucide-react';
import { usePurchaseListing } from '../hooks/usePurchaseListing';
import { AddToCartButton } from '../components/cart/AddToCartButton';

const SecondaryMarketplace = () => {
  const { user } = useAuth();
  const { balance: walletBalance, refreshWallet } = useWallet();
  const router = useRouter();
  const [listings, setListings] = useState<SecondaryListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const purchaseListing = usePurchaseListing(async () => {
    await loadListings();
    await refreshWallet(); // Refresh wallet after purchase
  });

  const loadListings = useCallback(async () => {
    setRefreshing(true);
    try {
      const listingsData = await fetchActiveListings({
        minPrice: minPrice ? parseInt(minPrice, 10) : undefined,
        maxPrice: maxPrice ? parseInt(maxPrice, 10) : undefined,
      });
      setListings(listingsData.listings);
      setTotal(listingsData.total);
    } catch (error) {
      console.error('Failed to load listings:', error);
    } finally {
      setRefreshing(false);
    }
  }, [minPrice, maxPrice]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await loadListings();
      } catch (error) {
        console.error('Failed to load marketplace:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [loadListings]);

  const handlePurchase = useCallback(
    async (listingId: string) => {
      try {
        await purchaseSecondaryListing(listingId);
        await loadListings();
      } catch (error: any) {
        console.error('Purchase failed:', error);
        alert(error?.message || 'Purchase failed');
      }
    },
    [loadListings]
  );

  const hasFilters = minPrice || maxPrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Hero Header */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-green-500/10 blur-3xl animate-pulse" />
          <div className="absolute top-20 right-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 px-4 py-2 text-sm font-semibold text-green-200 ring-1 ring-green-400/30">
                <ShoppingBag className="h-4 w-4" />
                Secondary Marketplace
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white via-green-100 to-emerald-100 bg-clip-text text-transparent">
                Buy & Sell Drops
              </h1>
              <p className="text-lg text-slate-300 max-w-2xl">
                Browse tokens listed for sale by other collectors. Buy rare drops or list your own collection.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadListings}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-500/20 p-3">
                  <ShoppingBag className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Active Listings</p>
                  <p className="text-2xl font-bold text-white">{total}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500/20 p-3">
                  <Coins className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Your Balance</p>
                  <p className="text-2xl font-bold text-white">{walletBalance} credits</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-500/20 p-3">
                  <TrendingUp className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Your Collection</p>
                  <button
                    onClick={() => router.push('/drops/collection')}
                    className="text-sm font-semibold text-purple-300 hover:text-purple-200 transition-colors"
                  >
                    View →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-400" />
            <span className="text-sm font-semibold text-slate-300">Filters:</span>
          </div>

          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min price"
            className="rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-400/50 w-32"
          />

          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max price"
            className="rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-400/50 w-32"
          />

          {hasFilters && (
            <button
              onClick={() => {
                setMinPrice('');
                setMaxPrice('');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/80 transition-colors"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          )}
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <ListingSkeleton key={i} />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Showing {listings.length} of {total} listings
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing) => {
                const ownership = listing.ownership;
                const disabled = walletBalance < listing.priceCredits || listing.sellerId === user?.id;

                return (
                  <div
                    key={listing.id}
                    className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 ring-2 ring-white/10 hover:ring-green-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-green-500/20"
                  >
                    {/* Token Number Badge */}
                    {ownership && (
                      <div className="absolute top-3 left-3 z-10">
                        <div className="rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/20 px-3 py-1 flex items-center gap-1.5">
                          <Hash className="h-3 w-3 text-slate-400" />
                          <span className="text-xs font-bold text-white">#{ownership.tokenNumber}</span>
                        </div>
                      </div>
                    )}

                    {/* Image Placeholder */}
                    <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
                      <div className="flex items-center justify-center h-full">
                        <Package className="h-16 w-16 text-slate-600" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-white line-clamp-2">
                          Token #{ownership?.tokenNumber || 'N/A'}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Listed by seller</p>
                      </div>

                      <div className="pt-2 border-t border-white/5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">Price</span>
                          <div className="flex items-center gap-1">
                            <Coins className="h-4 w-4 text-amber-400" />
                            <span className="text-lg font-bold text-white">{listing.priceCredits}</span>
                            <span className="text-sm text-slate-400">credits</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <button
                          onClick={() => handlePurchase(listing.id)}
                          disabled={disabled}
                          className="w-full rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-4 py-2.5 text-sm font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          {disabled
                            ? listing.sellerId === user?.id
                              ? 'Your Listing'
                              : 'Insufficient Credits'
                            : 'Purchase'}
                        </button>
                        {!disabled && listing.sellerId !== user?.id && (
                          <AddToCartButton
                            request={{
                              type: 'drop_listing',
                              listingId: listing.id,
                              quantity: 1,
                              metadata: {
                                title: `Token #${ownership?.tokenNumber || 'N/A'}`,
                                priceCredits: listing.priceCredits,
                                sellerHandle: listing.sellerHandle,
                                dropStatus: 'live',
                                stockAvailable: 1,
                              },
                            }}
                            variant="outline"
                            size="sm"
                            className="w-full"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="mt-16 rounded-3xl border border-dashed border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 p-16 text-center backdrop-blur-xl">
            <ShoppingBag className="mx-auto h-12 w-12 text-slate-500 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Listings Available</h3>
            <p className="text-slate-400 mb-6">
              {hasFilters
                ? 'No listings match your filters. Try adjusting your price range.'
                : 'No tokens are currently listed for sale. Be the first to list one!'}
            </p>
            <button
              onClick={() => router.push('/drops/collection')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 px-6 py-3 text-sm font-semibold text-white ring-1 ring-green-400/30 hover:from-green-500/30 hover:to-emerald-500/30 transition-all"
            >
              View My Collection
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecondaryMarketplace;

