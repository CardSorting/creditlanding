/**
 * Market Insights Dashboard Component
 * Displays market analytics, trends, and trading insights
 */

'use client';

import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, BarChart3, Sparkles } from 'lucide-react';
import Link from 'next/link';

export interface MarketStats {
  totalListings: number;
  activeListings: number;
  totalVolume: number;
  totalSales: number;
  averagePrice: number;
  floorPrice: number;
  ceilingPrice: number;
  medianPrice: number;
  volume24h: number;
  volume7d: number;
  volume30d: number;
  sales24h: number;
  sales7d: number;
  sales30d: number;
  averagePrice24h: number;
  averagePrice7d: number;
  averagePrice30d: number;
}

export interface TrendingAvatar {
  listingId: string;
  avatarId: string;
  title: string;
  priceCredits: number;
  salesCount: number;
  salesVelocity: number;
  priceChange24h: number;
  volume24h: number;
  trendingScore: number;
}

interface MarketInsightsProps {
  stats: MarketStats;
  trending?: TrendingAvatar[];
  loading?: boolean;
}

export function MarketInsights({ stats, trending, loading }: MarketInsightsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-slate-900/50 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  const volumeChange7d = stats.volume7d > 0 ? ((stats.volume7d - stats.volume24h * 7) / (stats.volume24h * 7)) * 100 : 0;
  const salesChange7d = stats.sales7d > 0 ? ((stats.sales7d - stats.sales24h * 7) / (stats.sales24h * 7)) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Volume */}
        <div className="p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-xl border-2 border-purple-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-400" />
            </div>
            {volumeChange7d !== 0 && (
              <div className={`flex items-center gap-1 text-sm font-semibold ${
                volumeChange7d > 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {volumeChange7d > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {Math.abs(volumeChange7d).toFixed(1)}%
              </div>
            )}
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {stats.totalVolume.toLocaleString()}
          </div>
          <div className="text-sm text-slate-400">Total Volume</div>
          <div className="mt-2 text-xs text-slate-500">
            24h: {stats.volume24h.toLocaleString()} • 7d: {stats.volume7d.toLocaleString()}
          </div>
        </div>

        {/* Active Listings */}
        <div className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl border-2 border-blue-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {stats.activeListings.toLocaleString()}
          </div>
          <div className="text-sm text-slate-400">Active Listings</div>
          <div className="mt-2 text-xs text-slate-500">
            Total: {stats.totalListings.toLocaleString()}
          </div>
        </div>

        {/* Floor Price */}
        <div className="p-6 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-xl border-2 border-emerald-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <TrendingDown className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {stats.floorPrice > 0 ? stats.floorPrice.toLocaleString() : '—'}
          </div>
          <div className="text-sm text-slate-400">Floor Price</div>
          <div className="mt-2 text-xs text-slate-500">
            Median: {stats.medianPrice.toLocaleString()}
          </div>
        </div>

        {/* Average Price */}
        <div className="p-6 bg-gradient-to-br from-pink-500/10 to-pink-600/5 rounded-xl border-2 border-pink-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-pink-500/20 rounded-lg">
              <BarChart3 className="w-5 h-5 text-pink-400" />
            </div>
            {stats.averagePrice24h > 0 && stats.averagePrice > 0 && (
              <div className={`flex items-center gap-1 text-sm font-semibold ${
                stats.averagePrice24h > stats.averagePrice ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {stats.averagePrice24h > stats.averagePrice ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {Math.abs(((stats.averagePrice24h - stats.averagePrice) / stats.averagePrice) * 100).toFixed(1)}%
              </div>
            )}
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {stats.averagePrice.toLocaleString()}
          </div>
          <div className="text-sm text-slate-400">Average Price</div>
          <div className="mt-2 text-xs text-slate-500">
            24h: {stats.averagePrice24h.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sales Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-slate-900/50 rounded-xl border border-slate-700/50">
          <div className="text-sm text-slate-400 mb-2">Total Sales</div>
          <div className="text-2xl font-bold text-white mb-1">{stats.totalSales.toLocaleString()}</div>
          <div className="text-xs text-slate-500">
            24h: {stats.sales24h} • 7d: {stats.sales7d} • 30d: {stats.sales30d}
          </div>
        </div>
        <div className="p-5 bg-slate-900/50 rounded-xl border border-slate-700/50">
          <div className="text-sm text-slate-400 mb-2">Price Range</div>
          <div className="text-lg font-bold text-white mb-1">
            {stats.floorPrice.toLocaleString()} - {stats.ceilingPrice.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500">Floor to Ceiling</div>
        </div>
        <div className="p-5 bg-slate-900/50 rounded-xl border border-slate-700/50">
          <div className="text-sm text-slate-400 mb-2">30-Day Volume</div>
          <div className="text-2xl font-bold text-white mb-1">{stats.volume30d.toLocaleString()}</div>
          <div className="text-xs text-slate-500">Total credits traded</div>
        </div>
      </div>

      {/* Trending Avatars */}
      {trending && trending.length > 0 && (
        <div className="p-6 bg-gradient-to-br from-slate-900/80 to-slate-950/80 rounded-xl border-2 border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-lg border border-amber-500/30">
                <TrendingUp className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Trending Now</h3>
                <p className="text-sm text-slate-400">Based on sales velocity and activity</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {trending.slice(0, 5).map((item, index) => (
              <Link
                key={item.listingId}
                href={`/gallery/avatar/${item.avatarId}`}
                className="flex items-center gap-4 p-4 bg-slate-800/50 hover:bg-slate-800/70 rounded-lg border border-slate-700/50 transition-all group"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
                  <span className="text-sm font-bold text-amber-300">#{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors truncate">
                    {item.title}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                    <span>{item.priceCredits.toLocaleString()} credits</span>
                    <span>•</span>
                    <span>{item.salesCount} sales</span>
                    {item.priceChange24h !== 0 && (
                      <>
                        <span>•</span>
                        <span className={item.priceChange24h > 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {item.priceChange24h > 0 ? '+' : ''}{item.priceChange24h.toFixed(1)}%
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <div className="px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-lg">
                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-300">
                      <Sparkles className="w-3 h-3" />
                      {item.trendingScore.toFixed(1)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

