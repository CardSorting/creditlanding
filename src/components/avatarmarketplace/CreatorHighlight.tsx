/**
 * Creator Highlight Component
 * Showcases top creators in the avatar marketplace
 */

'use client';

import Link from 'next/link';
import { 
  User, 
  TrendingUp, 
  Sparkles, 
  Award,
  Store,
  DollarSign
} from 'lucide-react';
import { type CreatorStats } from '../../services/avatarMarketplace/index';

interface CreatorHighlightProps {
  creator: CreatorStats;
  rank?: number;
}

export function CreatorHighlight({ creator, rank }: CreatorHighlightProps) {
  const getRankBadge = () => {
    if (!rank) return null;
    if (rank === 1) {
      return (
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/50 z-10">
          <Award className="w-5 h-5 text-white" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center shadow-lg shadow-slate-500/50 z-10">
          <span className="text-white font-bold text-sm">{rank}</span>
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg shadow-amber-500/50 z-10">
          <span className="text-white font-bold text-sm">{rank}</span>
        </div>
      );
    }
    return (
      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shadow-lg z-10">
        <span className="text-slate-300 font-bold text-xs">{rank}</span>
      </div>
    );
  };

  return (
    <Link
      href={`/avatarmarketplace?sellerId=${creator.userId}`}
      className="group relative block bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-xl border-2 border-slate-700/50 rounded-xl p-6 hover:border-purple-500/50 transition-all duration-300 hover:scale-[1.02]"
    >
      {getRankBadge()}

      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
            <User className="w-8 h-8 text-purple-400" />
          </div>
          {rank === 1 && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-slate-900">
              <Award className="w-4 h-4 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-purple-300 transition-colors truncate">
            {creator.seller_handle || creator.userId.substring(0, 12)}...
          </h3>
          <p className="text-sm text-slate-400">
            {creator.avatarCount} avatar{creator.avatarCount !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Revenue */}
        <div className="p-3 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-lg border border-emerald-500/20">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase">Revenue</span>
          </div>
          <div className="text-lg font-bold text-emerald-300">
            {creator.totalRevenue.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500">credits</div>
        </div>

        {/* Sales */}
        <div className="p-3 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-lg border border-blue-500/20">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase">Sales</span>
          </div>
          <div className="text-lg font-bold text-blue-300">
            {creator.totalSales}
          </div>
          <div className="text-xs text-slate-500">sold</div>
        </div>

        {/* Listings */}
        <div className="p-3 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-lg border border-purple-500/20">
          <div className="flex items-center gap-2 mb-1">
            <Store className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase">Listings</span>
          </div>
          <div className="text-lg font-bold text-purple-300">
            {creator.totalListings}
          </div>
          <div className="text-xs text-slate-500">active</div>
        </div>

        {/* Avg Price */}
        <div className="p-3 bg-gradient-to-br from-pink-500/10 to-pink-600/5 rounded-lg border border-pink-500/20">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase">Avg Price</span>
          </div>
          <div className="text-lg font-bold text-pink-300">
            {creator.averagePrice > 0 ? creator.averagePrice.toLocaleString() : '—'}
          </div>
          <div className="text-xs text-slate-500">credits</div>
        </div>
      </div>

      {/* View Profile Link */}
      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">View profile</span>
          <span className="text-purple-400 group-hover:text-purple-300 transition-colors">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}

interface TopCreatorsSectionProps {
  creators: CreatorStats[];
  loading?: boolean;
}

export function TopCreatorsSection({ creators, loading }: TopCreatorsSectionProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-64 bg-slate-900/50 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (creators.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400">No creators found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {creators.map((creator, index) => (
        <CreatorHighlight key={creator.userId} creator={creator} rank={index + 1} />
      ))}
    </div>
  );
}

