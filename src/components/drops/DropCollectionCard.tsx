import { useState } from 'react';
import { DropOwnershipToken } from '../../services/drops';
import { Package, Calendar, Coins, Hash, Send, ShoppingBag, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getPrimaryDropImage } from '../../utils/dropImageUtils';

interface DropCollectionCardProps {
  token: DropOwnershipToken;
  onTransfer?: (tokenId: string) => void;
  onListForSale?: (tokenId: string) => void;
  onViewActivity?: (tokenId: string) => void;
}

const rarityColors: Record<string, { bg: string; text: string; border: string }> = {
  common: {
    bg: 'bg-slate-500/20',
    text: 'text-slate-300',
    border: 'border-slate-500/30',
  },
  uncommon: {
    bg: 'bg-green-500/20',
    text: 'text-green-300',
    border: 'border-green-500/30',
  },
  rare: {
    bg: 'bg-blue-500/20',
    text: 'text-blue-300',
    border: 'border-blue-500/30',
  },
  epic: {
    bg: 'bg-purple-500/20',
    text: 'text-purple-300',
    border: 'border-purple-500/30',
  },
  legendary: {
    bg: 'bg-amber-500/20',
    text: 'text-amber-300',
    border: 'border-amber-500/30',
  },
};

const rarityLabels: Record<string, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export function DropCollectionCard({ 
  token, 
  onTransfer, 
  onListForSale,
  onViewActivity 
}: DropCollectionCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [imageError, setImageError] = useState(false);
  const listing = token.listing;
  const rarity = listing.dropRarity || 'common';
  const rarityStyle = rarityColors[rarity] || rarityColors.common;
  const isOwner = user?.id === token.ownerId;

  // Get image from designs, preferring primary variant
  const designs = listing.designs || [];
  const primaryVariantType = listing.dropTraits?.find(t => t.trait_type === '_primary_variant')?.value as 'alpha' | 'beta' | undefined;
  const mainImage = getPrimaryDropImage(designs, primaryVariantType);

  const handleClick = () => {
    // Navigate to token detail page
    navigate(`/drops/collection/${token.id}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      onClick={handleClick}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 ring-2 ring-white/10 hover:ring-amber-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20 cursor-pointer"
    >
      {/* Rarity indicator */}
      {listing.dropRarity && (
        <div className="absolute top-3 right-3 z-10">
          <div
            className={`rounded-full px-3 py-1 text-xs font-bold ${rarityStyle.bg} ${rarityStyle.text} ${rarityStyle.border} border backdrop-blur-sm`}
          >
            {rarityLabels[rarity]}
          </div>
        </div>
      )}

      {/* Token Number Badge */}
      <div className="absolute top-3 left-3 z-10">
        <div className="rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/20 px-3 py-1 flex items-center gap-1.5">
          <Hash className="h-3 w-3 text-slate-400" />
          <span className="text-xs font-bold text-white">#{token.tokenNumber}</span>
        </div>
      </div>

      {/* Image Section */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
        {imageError || !mainImage ? (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20">
            <Package className="h-16 w-16 text-slate-600" />
          </div>
        ) : (
          <>
            <img
              src={mainImage}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={() => setImageError(true)}
            />
            {/* Holographic effect overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-30 transition-opacity duration-300 mix-blend-color-dodge"
              style={{
                background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) 50%, rgba(165, 180, 252, 0.4) 50%, transparent 80%)`,
              }}
            />
            {/* Glossy overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

        {/* Collection Name */}
        {listing.dropCollectionName && (
          <div className="absolute bottom-3 left-3 right-3">
            <div className="rounded-lg bg-slate-900/80 backdrop-blur-sm border border-white/10 px-3 py-1.5">
              <p className="text-xs font-semibold text-amber-300 truncate">
                {listing.dropCollectionName}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 space-y-3">
        {/* Title */}
        <h3 className="text-lg font-bold text-white line-clamp-2 leading-tight group-hover:text-amber-200 transition-colors">
          {listing.title}
        </h3>

        {/* Description */}
        {listing.description && (
          <p className="text-sm text-slate-400 line-clamp-2">{listing.description}</p>
        )}

        {/* Token Details */}
        <div className="space-y-2 pt-2 border-t border-white/5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>Acquired</span>
            </div>
            <span className="text-slate-300 font-medium">{formatDate(token.acquiredAt)}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Coins className="h-3.5 w-3.5" />
              <span>Purchase Price</span>
            </div>
            <span className="text-amber-400 font-bold">{token.purchasePrice} credits</span>
          </div>
        </div>

        {/* Traits Preview */}
        {listing.dropTraits && listing.dropTraits.length > 0 && (
          <div className="pt-2 border-t border-white/5">
            <div className="flex flex-wrap gap-1.5">
              {listing.dropTraits.slice(0, 3).map((trait, index) => (
                <div
                  key={index}
                  className="rounded-md bg-slate-800/60 border border-white/10 px-2 py-1"
                >
                  <span className="text-xs text-slate-400">{trait.trait_type}:</span>
                  <span className="text-xs text-white font-medium ml-1">{trait.value}</span>
                </div>
              ))}
              {listing.dropTraits.length > 3 && (
                <div className="rounded-md bg-slate-800/60 border border-white/10 px-2 py-1">
                  <span className="text-xs text-slate-400">+{listing.dropTraits.length - 3}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-3 space-y-2">
          {isOwner && (
            <div className="grid grid-cols-2 gap-2">
              {onTransfer && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTransfer(token.id);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800/60 border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700/60 transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                  Transfer
                </button>
              )}
              {onListForSale && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onListForSale(token.id);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-3 py-2 text-xs font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 transition-all"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  List
                </button>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="flex-1 rounded-lg bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 border border-amber-400/30 px-4 py-2 text-sm font-semibold text-white hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all"
            >
              View Details
            </button>
            {onViewActivity && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewActivity(token.id);
                }}
                className="rounded-lg bg-slate-800/60 border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700/60 transition-all"
                title="View Activity"
              >
                <TrendingUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

