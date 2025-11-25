'use client';

import { DropListing } from '../../services/drops';
import { DropCountdown } from '../DropCountdown';
import { Zap, Users, Coins, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { getPrimaryDropImage } from '../../utils/dropImageUtils';

interface DropHeroCardProps {
  listing: DropListing;
  onPurchase: (listingId: string) => void;
  disabled: boolean;
  walletBalance: number;
}

export function DropHeroCard({ listing, onPurchase, disabled }: DropHeroCardProps) {
  const [imageError, setImageError] = useState(false);
  const dropInfo = listing.dropInfo;
  const primaryVariantType = listing.drop_traits?.find((t: { trait_type: string; value: string }) => t.trait_type === '_primary_variant')?.value as 'alpha' | 'beta' | undefined;
  const mainImage = getPrimaryDropImage(listing.designs, primaryVariantType);
  const stockPercentage = dropInfo?.stockLimit 
    ? Math.round(((dropInfo.stockAvailable || 0) / dropInfo.stockLimit) * 100)
    : 100;

  if (!dropInfo || !dropInfo.isDrop) return null;

  return (
    <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ring-2 ring-white/10 hover:ring-amber-400/50 transition-all duration-500">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-fuchsia-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Pulsing glow effect for live drops */}
      {dropInfo.isLive && (
        <div className="absolute inset-0 bg-amber-500/20 animate-pulse blur-3xl" />
      )}

      <div className="relative grid lg:grid-cols-2 gap-0">
        {/* Image Section */}
        <div className="relative h-64 lg:h-auto overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
          {mainImage && !imageError ? (
            <img
              src={mainImage}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20">
              <Zap className="h-16 w-16 text-amber-400/50" />
            </div>
          )}

          {/* Status Badge Overlay */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {dropInfo.isLive ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/90 backdrop-blur-md px-4 py-2 text-sm font-bold text-white shadow-lg shadow-amber-500/50 animate-pulse">
                <Zap className="h-4 w-4" />
                LIVE NOW
              </div>
            ) : dropInfo.dropStatus === 'upcoming' ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/90 backdrop-blur-md px-4 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/50">
                <Zap className="h-4 w-4" />
                UPCOMING
              </div>
            ) : null}
          </div>

          {/* Stock Progress Bar */}
          {dropInfo.stockLimit !== null && dropInfo.stockLimit !== undefined && (
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white uppercase tracking-wide">
                  Limited Edition
                </span>
                <span className="text-sm font-bold text-amber-300">
                  {dropInfo.stockAvailable || 0} / {dropInfo.stockLimit}
                </span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    stockPercentage > 50
                      ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                      : stockPercentage > 25
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                      : 'bg-gradient-to-r from-red-400 to-red-500'
                  }`}
                  style={{ width: `${stockPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Title and Teaser */}
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight">
                {listing.title}
              </h2>
              {dropInfo.dropTeaser && dropInfo.dropStatus === 'upcoming' && (
                <p className="text-lg text-indigo-200 font-medium leading-relaxed">
                  {dropInfo.dropTeaser}
                </p>
              )}
              {listing.description && dropInfo.dropStatus === 'live' && (
                <p className="text-slate-300 leading-relaxed line-clamp-3">
                  {listing.description}
                </p>
              )}
            </div>

            {/* Countdown Timer - Large and Prominent */}
            <div className="rounded-2xl bg-slate-800/80 backdrop-blur-sm border border-white/10 p-6">
              <DropCountdown
                dropStartTime={dropInfo.dropStartTime || undefined}
                dropEndTime={dropInfo.dropEndTime || undefined}
                dropStatus={dropInfo.dropStatus || undefined}
                timeUntilStart={dropInfo.timeUntilStart || undefined}
                timeUntilEnd={dropInfo.timeUntilEnd || undefined}
                className="justify-center text-lg"
              />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Coins className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase">Price</span>
                </div>
                <div className="text-xl font-bold text-white">{listing.price_credits}</div>
                <div className="text-xs text-slate-500">credits</div>
              </div>
              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Users className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase">Sales</span>
                </div>
                <div className="text-xl font-bold text-white">{listing.total_sales}</div>
                <div className="text-xs text-slate-500">purchased</div>
              </div>
              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase">Stock</span>
                </div>
                <div className="text-xl font-bold text-white">
                  {dropInfo.stockAvailable !== null ? dropInfo.stockAvailable : '∞'}
                </div>
                <div className="text-xs text-slate-500">remaining</div>
              </div>
            </div>
          </div>

          {/* Purchase Button */}
          <button
            onClick={() => onPurchase(listing.id)}
            disabled={disabled || !dropInfo.canPurchase}
            className={`mt-8 w-full rounded-xl px-6 py-4 text-lg font-bold text-white transition-all duration-300 ${
              dropInfo.isLive && dropInfo.canPurchase
                ? 'bg-gradient-to-r from-amber-500 via-fuchsia-500 to-indigo-500 hover:from-amber-600 hover:via-fuchsia-600 hover:to-indigo-600 shadow-lg shadow-amber-500/50 hover:shadow-xl hover:shadow-amber-500/60 hover:scale-105'
                : 'bg-slate-700/50 text-slate-400 cursor-not-allowed'
            }`}
          >
            {dropInfo.isLive && dropInfo.canPurchase ? (
              <span className="flex items-center justify-center gap-2">
                <Zap className="h-5 w-5" />
                Purchase Now - {listing.price_credits} Credits
              </span>
            ) : dropInfo.dropStatus === 'upcoming' ? (
              'Drop Not Started Yet'
            ) : dropInfo.dropStatus === 'ended' ? (
              'Drop Ended'
            ) : (
              'Unavailable'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

