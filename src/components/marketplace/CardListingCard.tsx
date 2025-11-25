'use client';

import { useState } from 'react';
import { Coins, ShoppingBag, X, ChevronLeft, ChevronRight, Eye, Share2, Zap } from 'lucide-react';
import { CardMarketplaceListing, Tag, ListingDesignPreview } from '../../services/cardMarketplace';
import { CreditDisplayInline } from '../CreditDisplay';
import { SearchHighlight } from '../SearchHighlight';
import { trackCardMarketplaceSearchClick } from '../../utils/cardMarketplaceSearchAnalytics';
import { DropCountdown } from '../DropCountdown';
import { AddToCartButton } from '../cart/AddToCartButton';
import { RecommendationBadge } from './RecommendationBadge';

interface CardListingCardProps {
  listing: CardMarketplaceListing;
  isOwner: boolean;
  alreadyBought: boolean;
  isOutOfStock: boolean;
  disabled: boolean;
  walletBalance: number;
  onPurchase: (listingId: string) => void;
  purchaseTarget: string | null;
  onTagClick?: (tagName: string) => void;
  searchQuery?: string;
  recommendationType?: 'collaborative' | 'content' | 'hybrid' | 'trending';
  recommendationReason?: string;
  recommendationScore?: number;
}

export function CardListingCard({
  listing,
  isOwner,
  alreadyBought,
  isOutOfStock,
  disabled,
  walletBalance,
  onPurchase,
  purchaseTarget,
  onTagClick,
  searchQuery = '',
  recommendationType,
  recommendationReason,
  recommendationScore,
}: CardListingCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showQuickView, setShowQuickView] = useState(false);
  const [imageError, setImageError] = useState(false);

  const designs = listing.designs || [];
  const hasMultipleImages = designs.length > 1;
  const currentImage = designs[currentImageIndex];

  const handlePreviousImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : designs.length - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev < designs.length - 1 ? prev + 1 : 0));
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/marketplace?listing=${listing.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: listing.description || '',
          url,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  return (
    <>
      <div className="group relative overflow-hidden rounded-2xl bg-slate-900/70 ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:ring-indigo-400/50 hover:shadow-xl hover:shadow-indigo-500/10">
        {/* Image Gallery */}
        <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
          {currentImage && !imageError ? (
            <>
              <img
                src={currentImage.image_data_url}
                alt={currentImage.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={() => setImageError(true)}
              />
              {/* Image Navigation */}
              {hasMultipleImages && (
                <>
                  <button
                    onClick={handlePreviousImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/80 group-hover:opacity-100"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/80 group-hover:opacity-100"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {/* Image Indicators */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {designs.map((_: ListingDesignPreview, index: number) => (
                      <button
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(index);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          index === currentImageIndex
                            ? 'w-6 bg-white'
                            : 'w-1.5 bg-white/40 hover:bg-white/60'
                        }`}
                        aria-label={`Go to image ${index + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-slate-500">
              <ShoppingBag className="h-5 w-5" />
              No preview
            </div>
          )}

          {/* Tags Overlay */}
          {listing.tags && listing.tags.length > 0 && (
            <div className="absolute top-2 left-2 flex flex-wrap gap-1 max-w-[60%]">
              {listing.tags.slice(0, 3).map((tag: Tag) => (
                <button
                  key={tag.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTagClick?.(tag.name);
                  }}
                  className="rounded-full bg-black/70 px-2 py-0.5 text-xs text-white backdrop-blur-sm ring-1 ring-white/20 hover:bg-black/90 transition-colors"
                >
                  {tag.displayName}
                </button>
              ))}
              {listing.tags.length > 3 && (
                <span className="rounded-full bg-black/70 px-2 py-0.5 text-xs text-white backdrop-blur-sm ring-1 ring-white/20">
                  +{listing.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Recommendation Badge */}
          {recommendationType && recommendationReason && (
            <div className="absolute top-2 right-2 z-10">
              <RecommendationBadge
                type={recommendationType}
                reason={recommendationReason}
                score={recommendationScore}
              />
            </div>
          )}

          {/* Quick View Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowQuickView(true);
            }}
            className={`absolute ${recommendationType ? 'top-12' : 'top-2'} right-2 rounded-full bg-black/70 p-2 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/90 group-hover:opacity-100`}
            aria-label="Quick view"
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Status Badges */}
          {listing.is_drop && listing.dropInfo?.isLive && (
            <div className="absolute top-2 left-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200 ring-2 ring-amber-400/50 backdrop-blur-sm animate-pulse">
              <Zap className="inline h-3 w-3 mr-1" />
              LIVE DROP
            </div>
          )}
          {listing.is_drop && listing.dropInfo?.dropStatus === 'upcoming' && (
            <div className="absolute top-2 left-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200 ring-2 ring-indigo-400/50 backdrop-blur-sm">
              UPCOMING DROP
            </div>
          )}
          {isOwner && (
            <div className="absolute bottom-2 right-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-200 ring-1 ring-emerald-400/40 backdrop-blur-sm">
              Your listing
            </div>
          )}
          {alreadyBought && !isOwner && (
            <div className="absolute bottom-2 right-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/40 backdrop-blur-sm">
              Purchased
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-5 space-y-4">
          {/* Title */}
          <h4 className="text-xl font-bold text-white line-clamp-2 leading-tight">
            <SearchHighlight text={listing.title} query={searchQuery} />
          </h4>

          {/* Drop Teaser (shown before drop goes live) */}
          {listing.is_drop && listing.dropInfo?.dropStatus === 'upcoming' && listing.drop_teaser && (
            <div className="rounded-xl bg-indigo-500/10 border border-indigo-400/20 p-3 mb-2">
              <p className="text-sm font-medium text-indigo-200 leading-relaxed">
                {listing.drop_teaser}
              </p>
            </div>
          )}

          {/* Description */}
          <p className="line-clamp-2 text-sm text-slate-400 leading-relaxed">
            <SearchHighlight text={listing.description || 'No description provided.'} query={searchQuery} />
          </p>

          {/* Drop Countdown */}
          {listing.is_drop && listing.dropInfo && (
            <div className="rounded-xl bg-slate-800/50 border border-white/5 p-3">
              <DropCountdown
                dropStartTime={listing.dropInfo.dropStartTime || undefined}
                dropEndTime={listing.dropInfo.dropEndTime || undefined}
                dropStatus={listing.dropInfo.dropStatus || undefined}
                timeUntilStart={listing.dropInfo.timeUntilStart || undefined}
                timeUntilEnd={listing.dropInfo.timeUntilEnd || undefined}
              />
              {listing.dropInfo.stockLimit !== null && listing.dropInfo.stockLimit !== undefined && (
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Limited Edition</span>
                  <span className="font-bold text-amber-300">
                    {listing.dropInfo.stockAvailable || 0} / {listing.dropInfo.stockLimit} remaining
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Price and Status */}
          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-4 py-2 text-sm font-bold text-indigo-200 ring-2 ring-indigo-400/40">
              <Coins className="h-4 w-4" />
              {listing.price_credits} credits
            </span>
            {listing.stock_limit !== null && listing.stock_limit !== undefined && (
              <span
                className={`text-sm font-semibold ${
                  isOutOfStock ? 'text-red-400' : 'text-amber-300'
                }`}
              >
                {isOutOfStock ? 'Out of stock' : `${listing.stock_available || 0} left`}
              </span>
            )}
          </div>

          {/* Tags */}
          {listing.tags && listing.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {listing.tags.map((tag: Tag) => (
                <button
                  key={tag.id}
                  onClick={() => onTagClick?.(tag.name)}
                  className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                >
                  {tag.displayName}
                </button>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-3 text-xs text-slate-400 border-t border-white/5">
            <div className="flex items-center gap-2 font-medium">
              <ShoppingBag className="h-4 w-4" />
              {listing.total_sales} {listing.total_sales === 1 ? 'sale' : 'sales'}
            </div>
            {listing.stock_limit === null && (
              <span className="text-emerald-300 font-semibold">Unlimited</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-4 space-y-2">
            {/* Buy Now Button */}
            <button
              disabled={disabled || purchaseTarget === listing.id || isOwner || alreadyBought || isOutOfStock || (walletBalance < listing.price_credits) || (listing.is_drop && listing.dropInfo && !listing.dropInfo.canPurchase)}
              onClick={() => {
                if (searchQuery) {
                  // Track search result click
                  const position = 0; // Would need to be passed as prop for accurate tracking
                  trackCardMarketplaceSearchClick(searchQuery, listing.id, listing.title, position);
                }
                onPurchase(listing.id);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-indigo-600 hover:to-fuchsia-600 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:from-indigo-500 disabled:hover:to-fuchsia-500 disabled:hover:translate-y-0"
            >
              {purchaseTarget === listing.id ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  <Coins className="h-4 w-4" />
                  {isOwner
                    ? 'Listed by you'
                    : alreadyBought
                    ? 'Already purchased'
                    : isOutOfStock
                    ? 'Out of stock'
                    : walletBalance < listing.price_credits
                    ? 'Insufficient credits'
                    : listing.is_drop && listing.dropInfo && !listing.dropInfo.canPurchase
                    ? listing.dropInfo.dropStatus === 'upcoming'
                      ? 'Drop not started'
                      : 'Drop ended'
                    : (
                        <>
                          Buy for <CreditDisplayInline amount={listing.price_credits} showIcon={false} />
                        </>
                      )}
                </>
              )}
            </button>
            
            {/* Add to Cart Button */}
            {!isOwner && !alreadyBought && !isOutOfStock && walletBalance >= listing.price_credits && (!listing.is_drop || (listing.dropInfo && listing.dropInfo.canPurchase)) && (
              <AddToCartButton
                request={{
                  type: 'card_listing',
                  listingId: listing.id,
                  quantity: 1,
                  metadata: {
                    title: listing.title,
                    priceCredits: listing.price_credits,
                    imageUrl: currentImage?.image_data_url,
                    sellerHandle: listing.seller_handle || undefined,
                    designSetId: listing.design_set_id,
                  },
                }}
                variant="outline"
                size="sm"
                className="w-full"
                disabled={disabled || purchaseTarget === listing.id}
              />
            )}
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      {showQuickView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn"
          onClick={() => setShowQuickView(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-slate-900 ring-1 ring-white/10 overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowQuickView(false)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/70 p-2 text-white backdrop-blur-sm hover:bg-black/90 transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Content */}
            <div className="grid md:grid-cols-2 gap-6 p-6">
              {/* Image Gallery */}
              <div className="space-y-4">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-800">
                  {currentImage && !imageError ? (
                    <img
                      src={currentImage.image_data_url}
                      alt={currentImage.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-500">
                      <ShoppingBag className="h-12 w-12" />
                    </div>
                  )}
                  {hasMultipleImages && (
                    <>
                      <button
                        onClick={handlePreviousImage}
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white backdrop-blur-sm hover:bg-black/90"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white backdrop-blur-sm hover:bg-black/90"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>
                {hasMultipleImages && (
                  <div className="grid grid-cols-4 gap-2">
                    {designs.map((design: ListingDesignPreview, index: number) => (
                      <button
                        key={design.id}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`aspect-square overflow-hidden rounded-lg ring-2 transition-all ${
                          index === currentImageIndex
                            ? 'ring-indigo-400'
                            : 'ring-transparent hover:ring-white/20'
                        }`}
                      >
                        <img
                          src={design.image_data_url}
                          alt={design.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    <SearchHighlight text={listing.title} query={searchQuery} />
                  </h3>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-sm font-semibold text-indigo-200 ring-1 ring-indigo-400/40">
                      <Coins className="h-4 w-4" />
                      {listing.price_credits} credits
                    </span>
                    <button
                      onClick={handleShare}
                      className="rounded-full bg-white/5 p-2 text-slate-300 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                      aria-label="Share"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {listing.description && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold text-slate-300">Description</h4>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      <SearchHighlight text={listing.description} query={searchQuery} />
                    </p>
                  </div>
                )}

                {listing.tags && listing.tags.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold text-slate-300">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {listing.tags.map((tag: Tag) => (
                        <button
                          key={tag.id}
                          onClick={() => {
                            onTagClick?.(tag.name);
                            setShowQuickView(false);
                          }}
                          className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/40 hover:bg-indigo-500/30 transition-colors"
                        >
                          {tag.displayName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div>
                    <div className="text-xs text-slate-400">Sales</div>
                    <div className="text-lg font-semibold text-white">{listing.total_sales}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Stock</div>
                    <div className="text-lg font-semibold text-white">
                      {listing.stock_limit === null
                        ? 'Unlimited'
                        : `${listing.stock_available || 0} / ${listing.stock_limit}`}
                    </div>
                  </div>
                </div>

                <button
                  disabled={disabled || purchaseTarget === listing.id}
                  onClick={() => {
                    onPurchase(listing.id);
                    setShowQuickView(false);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-indigo-600 hover:to-fuchsia-600 hover:shadow-xl hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {purchaseTarget === listing.id ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Coins className="h-4 w-4" />
                      {isOwner
                        ? 'Listed by you'
                        : alreadyBought
                        ? 'Already purchased'
                        : isOutOfStock
                        ? 'Out of stock'
                        : walletBalance < listing.price_credits
                        ? 'Insufficient credits'
                        : listing.is_drop && listing.dropInfo && !listing.dropInfo.canPurchase
                        ? listing.dropInfo.dropStatus === 'upcoming'
                          ? 'Drop not started'
                          : 'Drop ended'
                        : `Buy for ${listing.price_credits} credits`}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

