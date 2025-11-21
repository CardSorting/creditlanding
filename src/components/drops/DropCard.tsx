import { DropListing } from '../../services/drops';
import { DropCountdown } from '../DropCountdown';
import { Zap, Coins, Users } from 'lucide-react';
import { useState } from 'react';
import { getPrimaryDropImage } from '../../utils/dropImageUtils';

interface DropCardProps {
  listing: DropListing;
  onPurchase: (listingId: string) => void;
  disabled: boolean;
  walletBalance: number;
}

export function DropCard({ listing, onPurchase, disabled, walletBalance }: DropCardProps) {
  const [imageError, setImageError] = useState(false);
  const dropInfo = listing.dropInfo;
  // Extract primary variant type from traits if stored there, or default to alpha
  const primaryVariantType = listing.drop_traits?.find((t: { trait_type: string; value: string }) => t.trait_type === '_primary_variant')?.value as 'alpha' | 'beta' | undefined;
  const mainImage = getPrimaryDropImage(listing.designs, primaryVariantType);
  const stockPercentage = dropInfo?.stockLimit 
    ? Math.round(((dropInfo.stockAvailable || 0) / dropInfo.stockLimit) * 100)
    : 100;

  if (!dropInfo || !dropInfo.isDrop) return null;

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 ring-2 ring-white/10 hover:ring-amber-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20">
      {/* Animated gradient overlay */}
      {dropInfo.isLive && (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-fuchsia-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}

      {/* Image Section */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
        {mainImage && !imageError ? (
          <img
            src={mainImage}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20">
            <Zap className="h-12 w-12 text-amber-400/50" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          {dropInfo.isLive ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-lg shadow-amber-500/50 animate-pulse">
              <Zap className="h-3 w-3" />
              LIVE
            </div>
          ) : dropInfo.dropStatus === 'upcoming' ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-lg shadow-indigo-500/50">
              <Zap className="h-3 w-3" />
              UPCOMING
            </div>
          ) : null}
        </div>

        {/* Stock Indicator */}
        {dropInfo.stockLimit !== null && dropInfo.stockLimit !== undefined && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-white">Stock</span>
              <span className="text-xs font-bold text-amber-300">
                {dropInfo.stockAvailable || 0}/{dropInfo.stockLimit}
              </span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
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
      <div className="p-5 space-y-4">
        {/* Title */}
        <h3 className="text-xl font-bold text-white line-clamp-2 leading-tight">
          {listing.title}
        </h3>

        {/* Teaser (for upcoming) or Description */}
        {dropInfo.dropTeaser && dropInfo.dropStatus === 'upcoming' ? (
          <p className="text-sm text-indigo-200 font-medium line-clamp-2">
            {dropInfo.dropTeaser}
          </p>
        ) : listing.description ? (
          <p className="text-sm text-slate-400 line-clamp-2">
            {listing.description}
          </p>
        ) : null}

        {/* Countdown Timer */}
        <div className="rounded-xl bg-slate-800/60 backdrop-blur-sm border border-white/10 p-3">
          <DropCountdown
            dropStartTime={dropInfo.dropStartTime || undefined}
            dropEndTime={dropInfo.dropEndTime || undefined}
            dropStatus={dropInfo.dropStatus || undefined}
            timeUntilStart={dropInfo.timeUntilStart || undefined}
            timeUntilEnd={dropInfo.timeUntilEnd || undefined}
            className="text-sm"
          />
        </div>

        {/* Price and Stats */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-amber-400" />
            <span className="text-lg font-bold text-white">{listing.price_credits}</span>
            <span className="text-sm text-slate-400">credits</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <Users className="h-4 w-4" />
            <span className="text-sm">{listing.total_sales}</span>
          </div>
        </div>

        {/* Purchase Button */}
        <button
          onClick={() => onPurchase(listing.id)}
          disabled={disabled || !dropInfo.canPurchase}
          className={`w-full rounded-xl px-4 py-3 text-sm font-bold transition-all duration-300 ${
            dropInfo.isLive && dropInfo.canPurchase
              ? 'bg-gradient-to-r from-amber-500 to-fuchsia-500 text-white hover:from-amber-600 hover:to-fuchsia-600 shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105'
              : 'bg-slate-700/50 text-slate-400 cursor-not-allowed'
          }`}
        >
          {dropInfo.isLive && dropInfo.canPurchase ? (
            <span className="flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" />
              Buy Now
            </span>
          ) : dropInfo.dropStatus === 'upcoming' ? (
            'Not Started'
          ) : dropInfo.dropStatus === 'ended' ? (
            'Ended'
          ) : (
            'Unavailable'
          )}
        </button>
      </div>
    </div>
  );
}

