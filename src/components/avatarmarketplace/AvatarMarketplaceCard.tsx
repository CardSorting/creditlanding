/**
 * Avatar Marketplace Card Component
 * OpenSea-style card for displaying avatar listings
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  User, 
  ShoppingCart, 
  TrendingUp, 
  Clock,
  Shield,
  Loader
} from 'lucide-react';
import { type AvatarListing } from '../../services/avatarMarketplace/index';
import { formatDate } from '../../utils/dateUtils';
import { AddToCartButton } from '../cart/AddToCartButton';

interface AvatarMarketplaceCardProps {
  listing: AvatarListing;
  currentUserId?: string;
  walletBalance: number;
  isPurchasing?: boolean;
  onPurchase?: (listingId: string) => void;
}

export function AvatarMarketplaceCard({
  listing,
  currentUserId,
  walletBalance,
  isPurchasing = false,
  onPurchase,
}: AvatarMarketplaceCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const canPurchase = 
    listing.status === 'active' &&
    currentUserId &&
    currentUserId !== listing.seller_id &&
    walletBalance >= listing.price_credits;

  const handlePurchase = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canPurchase && onPurchase) {
      onPurchase(listing.id);
    }
  };

  return (
    <Link
      href={`/gallery/avatar/${listing.avatar_id}`}
      className="group relative block bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-xl border-2 border-slate-700/50 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:border-purple-500/50 transition-all duration-300 hover:scale-[1.02]"
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-gradient-to-br from-purple-500/10 to-pink-500/10 overflow-hidden">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
            <Loader className="w-8 h-8 text-purple-400 animate-spin" />
          </div>
        )}
        {listing.avatar.outputImageUrl && !imageError ? (
          <img
            src={listing.avatar.outputImageUrl}
            alt={listing.title}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            } group-hover:scale-110 transition-transform duration-500`}
            onLoad={() => setImageLoading(false)}
            onError={() => {
              setImageError(true);
              setImageLoading(false);
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Sparkles className="w-16 h-16 text-purple-400/30" />
          </div>
        )}

        {/* Status Badge */}
        {listing.status !== 'active' && (
          <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-slate-900/90 backdrop-blur-sm border border-slate-700/50">
            <span className="text-xs font-bold text-slate-300 uppercase">
              {listing.status}
            </span>
          </div>
        )}

        {/* Attribution Badge */}
        {listing.avatar.originalCreatorId && listing.avatar.originalCreatorId !== listing.avatar.userId && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-blue-500/20 backdrop-blur-sm border border-blue-500/30">
            <Shield className="w-3.5 h-3.5 text-blue-300" />
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-2 text-white">
              <User className="w-4 h-4" />
              <span className="text-sm font-semibold truncate">
                {listing.seller_handle || listing.seller_id.substring(0, 8)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <div>
          <h3 className="text-lg font-bold text-white mb-1 line-clamp-2 group-hover:text-purple-300 transition-colors">
            {listing.title}
          </h3>
          {listing.description && (
            <p className="text-sm text-slate-400 line-clamp-2">
              {listing.description}
            </p>
          )}
        </div>

        {/* Creator Info */}
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <User className="w-4 h-4" />
          <span className="truncate">
            {listing.seller_handle || listing.seller_id.substring(0, 12)}...
          </span>
          {listing.avatar.originalCreatorId && listing.avatar.originalCreatorId !== listing.avatar.userId && (
            <>
              <span className="text-slate-600">•</span>
              <span className="text-blue-400 text-xs">Derivative</span>
            </>
          )}
        </div>

        {/* Stats */}
        {listing.total_sales > 0 && (
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{listing.total_sales} sale{listing.total_sales !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDate(listing.created_at)}</span>
            </div>
          </div>
        )}

        {/* Price and Purchase */}
        <div className="pt-2 border-t border-slate-700/50 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400 mb-1">Price</div>
              <div className="flex items-baseline gap-1">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-xl font-bold text-white">
                  {listing.price_credits.toLocaleString()}
                </span>
                <span className="text-sm text-slate-400">credits</span>
              </div>
            </div>

            {canPurchase && (
              <button
                onClick={handlePurchase}
                disabled={isPurchasing}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-purple-500/20"
              >
                {isPurchasing ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Purchasing...</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Buy Now</span>
                  </>
                )}
              </button>
            )}

            {!canPurchase && listing.status === 'active' && currentUserId === listing.seller_id && (
              <div className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-xs text-slate-400">
                Your listing
              </div>
            )}

            {!canPurchase && listing.status === 'active' && walletBalance < listing.price_credits && currentUserId && currentUserId !== listing.seller_id && (
              <div className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-xs text-red-300">
                Insufficient credits
              </div>
            )}
          </div>

          {/* Add to Cart Button */}
          {canPurchase && (
            <div onClick={(e) => e.stopPropagation()}>
              <AddToCartButton
                request={{
                  type: 'avatar_listing',
                  listingId: listing.id,
                  quantity: 1,
                  metadata: {
                    title: listing.title,
                    priceCredits: listing.price_credits,
                    imageUrl: listing.avatar.outputImageUrl || undefined,
                    sellerHandle: listing.seller_handle || undefined,
                    avatarId: listing.avatar_id,
                  },
                }}
                variant="outline"
                size="sm"
                className="w-full"
                disabled={isPurchasing}
              />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

