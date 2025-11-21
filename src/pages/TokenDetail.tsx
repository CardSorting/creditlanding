import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchOwnershipToken,
  fetchTokenActivity,
  fetchTokenRarity,
  fetchTransferHistory,
  DropOwnershipToken,
  ActivityRecord,
  TransferRecord,
  RarityScore,
} from '../services/drops';
import { getPrimaryDropImage, getSortedDropDesigns } from '../utils/dropImageUtils';
import {
  ArrowLeft,
  Share2,
  Copy,
  Check,
  Calendar,
  Coins,
  Hash,
  User,
  Package,
  TrendingUp,
  Sparkles,
  Layers,
  Trophy,
  Send,
  ShoppingBag,
  Clock,
  Gift,
  X,
} from 'lucide-react';
import { TransferTokenModal } from '../components/drops/TransferTokenModal';
import { ListForSaleModal } from '../components/drops/ListForSaleModal';

type Tab = 'details' | 'traits' | 'activity' | 'provenance';

const rarityColors: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  common: {
    bg: 'bg-slate-500/20',
    text: 'text-slate-300',
    border: 'border-slate-500/30',
    glow: 'shadow-slate-500/20',
  },
  uncommon: {
    bg: 'bg-green-500/20',
    text: 'text-green-300',
    border: 'border-green-500/30',
    glow: 'shadow-green-500/20',
  },
  rare: {
    bg: 'bg-blue-500/20',
    text: 'text-blue-300',
    border: 'border-blue-500/30',
    glow: 'shadow-blue-500/20',
  },
  epic: {
    bg: 'bg-purple-500/20',
    text: 'text-purple-300',
    border: 'border-purple-500/30',
    glow: 'shadow-purple-500/20',
  },
  legendary: {
    bg: 'bg-amber-500/20',
    text: 'text-amber-300',
    border: 'border-amber-500/30',
    glow: 'shadow-amber-500/20',
  },
};

export default function TokenDetail() {
  const { tokenId } = useParams<{ tokenId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [token, setToken] = useState<DropOwnershipToken | null>(null);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [rarityScore, setRarityScore] = useState<RarityScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);

  useEffect(() => {
    if (!tokenId) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const [tokenData, activityData, transferData, rarityData] = await Promise.all([
          fetchOwnershipToken(tokenId),
          fetchTokenActivity(tokenId).catch(() => ({ activities: [], total: 0 })),
          fetchTransferHistory(tokenId).catch(() => []),
          fetchTokenRarity(tokenId).catch(() => null),
        ]);

        if (tokenData) {
          setToken(tokenData);
          setActivities(activityData.activities || []);
          setTransfers(transferData || []);
          setRarityScore(rarityData);
        }
      } catch (error) {
        console.error('Failed to load token:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [tokenId]);

  const handleShare = async () => {
    const url = `${window.location.origin}/drops/collection/${tokenId}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: token?.listing.title || 'Drop Token',
          text: `Check out this ${token?.listing.dropRarity || 'rare'} drop token!`,
          url,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/drops/collection/${tokenId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-400"></div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-slate-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Token Not Found</h2>
          <p className="text-slate-400 mb-6">The token you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/drops/collection')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 px-6 py-3 text-sm font-semibold text-white ring-1 ring-amber-400/30 hover:from-amber-500/30 hover:to-fuchsia-500/30 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Collection
          </button>
        </div>
      </div>
    );
  }

  const listing = token.listing;
  const designs = listing.designs || [];
  const rarity = listing.dropRarity || 'common';
  const rarityStyle = rarityColors[rarity] || rarityColors.common;
  const isOwner = user?.id === token.ownerId;
  // Get primary variant type and sort designs with primary first
  const primaryVariantType = listing.dropTraits?.find(t => t.trait_type === '_primary_variant')?.value as 'alpha' | 'beta' | undefined;
  const sortedDesigns = getSortedDropDesigns(designs, primaryVariantType);
  const currentImage = sortedDesigns[currentImageIndex];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'mint':
        return <Sparkles className="h-4 w-4" />;
      case 'transfer':
        return <Send className="h-4 w-4" />;
      case 'sale':
        return <ShoppingBag className="h-4 w-4" />;
      case 'list':
        return <TrendingUp className="h-4 w-4" />;
      case 'cancel':
        return <X className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getTransferIcon = (type: string) => {
    switch (type) {
      case 'purchase':
        return <ShoppingBag className="h-4 w-4" />;
      case 'transfer':
        return <Send className="h-4 w-4" />;
      case 'gift':
        return <Gift className="h-4 w-4" />;
      case 'sale':
        return <Coins className="h-4 w-4" />;
      default:
        return <Send className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/drops/collection')}
              className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Image */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 ring-2 ring-white/10">
              {imageError || !currentImage ? (
                <div className="flex items-center justify-center h-full bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20">
                  <Package className="h-24 w-24 text-slate-600" />
                </div>
              ) : (
                <>
                  <img
                    src={currentImage.image_data_url}
                    alt={currentImage.name}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                  />
                  {/* Holographic effect */}
                  <div className="absolute inset-0 pointer-events-none opacity-30 mix-blend-color-dodge"
                    style={{
                      background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) 50%, rgba(165, 180, 252, 0.4) 50%, transparent 80%)`,
                    }}
                  />
                </>
              )}

              {/* Rarity Badge */}
              {listing.dropRarity && (
                <div className="absolute top-4 right-4">
                  <div className={`rounded-full px-4 py-2 text-sm font-bold ${rarityStyle.bg} ${rarityStyle.text} ${rarityStyle.border} border backdrop-blur-sm shadow-lg ${rarityStyle.glow}`}>
                    {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                  </div>
                </div>
              )}

              {/* Token Number */}
              <div className="absolute top-4 left-4">
                <div className="rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/20 px-4 py-2 flex items-center gap-2">
                  <Hash className="h-4 w-4 text-slate-400" />
                  <span className="text-sm font-bold text-white">#{token.tokenNumber}</span>
                </div>
              </div>
            </div>

            {/* Image Thumbnails */}
            {sortedDesigns.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {sortedDesigns.map((design, index) => (
                  <button
                    key={design.id}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setImageError(false);
                    }}
                    className={`aspect-square overflow-hidden rounded-xl ring-2 transition-all ${
                      index === currentImageIndex
                        ? 'ring-amber-400'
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

            {/* Rarity Score */}
            {rarityScore && (
              <div className="rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-white/10 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Trophy className="h-5 w-5 text-amber-400" />
                  <h3 className="text-lg font-bold">Rarity Score</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Overall Score</span>
                    <span className="text-xl font-bold text-white">{rarityScore.rarityScore.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Rank</span>
                    <span className="text-lg font-semibold text-amber-400">#{rarityScore.overallRank}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Title & Collection */}
            <div>
              <div className="mb-2">
                {listing.dropCollectionName && (
                  <Link
                    to={`/drops/collection?collectionName=${encodeURIComponent(listing.dropCollectionName)}`}
                    className="inline-block text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                  >
                    {listing.dropCollectionName}
                  </Link>
                )}
              </div>
              <h1 className="text-4xl font-bold mb-2">{listing.title}</h1>
              {listing.description && (
                <p className="text-lg text-slate-300">{listing.description}</p>
              )}
            </div>

            {/* Owner Actions */}
            {isOwner && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTransferModalOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/60 border border-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700/60 transition-all"
                >
                  <Send className="h-4 w-4" />
                  Transfer
                </button>
                <button
                  onClick={() => setListModalOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 px-4 py-3 text-sm font-semibold text-white hover:from-green-500/30 hover:to-emerald-500/30 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  List for Sale
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="border-b border-white/10">
              <div className="flex gap-4">
                {(['details', 'traits', 'activity', 'provenance'] as Tab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 px-2 text-sm font-semibold capitalize transition-colors ${
                      activeTab === tab
                        ? 'text-white border-b-2 border-amber-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Hash className="h-4 w-4" />
                        <span className="text-sm">Token Number</span>
                      </div>
                      <p className="text-xl font-bold">#{token.tokenNumber}</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Coins className="h-4 w-4" />
                        <span className="text-sm">Purchase Price</span>
                      </div>
                      <p className="text-xl font-bold text-amber-400">{token.purchasePrice} credits</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">Acquired</span>
                      </div>
                      <p className="text-sm font-medium">{formatDate(token.acquiredAt)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/60 border border-white/10 p-4">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <User className="h-4 w-4" />
                        <span className="text-sm">Seller</span>
                      </div>
                      <p className="text-sm font-medium">{listing.sellerHandle || 'Unknown'}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'traits' && (
                <div className="space-y-4">
                  {listing.dropTraits && listing.dropTraits.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {listing.dropTraits.map((trait, index) => (
                        <div
                          key={index}
                          className="rounded-xl bg-slate-800/60 border border-white/10 p-4"
                        >
                          <div className="text-xs text-slate-400 mb-1">{trait.trait_type}</div>
                          <div className="text-sm font-semibold">{trait.value}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Layers className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No traits available</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'activity' && (
                <div className="space-y-4">
                  {activities.length > 0 ? (
                    <div className="space-y-3">
                      {activities.map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-start gap-4 rounded-xl bg-slate-800/60 border border-white/10 p-4"
                        >
                          <div className="rounded-full bg-slate-700/60 p-2">
                            {getActivityIcon(activity.activityType)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold capitalize">
                                {activity.activityType}
                              </span>
                              {activity.price && (
                                <span className="text-sm font-bold text-amber-400">
                                  {activity.price} credits
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400">{formatDate(activity.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No activity yet</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'provenance' && (
                <div className="space-y-4">
                  {transfers.length > 0 ? (
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-700" />
                      <div className="space-y-4">
                        {transfers.map((transfer, index) => (
                          <div key={transfer.id} className="relative flex items-start gap-4">
                            <div className="relative z-10 rounded-full bg-slate-800 border-2 border-white/20 p-2">
                              {getTransferIcon(transfer.transferType)}
                            </div>
                            <div className="flex-1 rounded-xl bg-slate-800/60 border border-white/10 p-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold capitalize">
                                  {transfer.transferType}
                                </span>
                                {transfer.transferPrice && (
                                  <span className="text-sm font-bold text-amber-400">
                                    {transfer.transferPrice} credits
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mb-1">
                                From: {transfer.fromOwnerId === token.ownerId ? 'You' : 'User'}
                              </p>
                              <p className="text-xs text-slate-400 mb-2">
                                To: {transfer.toOwnerId === token.ownerId ? 'You' : 'User'}
                              </p>
                              {transfer.note && (
                                <p className="text-sm text-slate-300 italic">"{transfer.note}"</p>
                              )}
                              <p className="text-xs text-slate-500 mt-2">
                                {formatDate(transfer.transferredAt)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Send className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No transfer history</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      {transferModalOpen && (
        <TransferTokenModal
          tokenId={token.id}
          tokenTitle={token.listing.title}
          tokenNumber={token.tokenNumber}
          isOpen={transferModalOpen}
          onClose={() => setTransferModalOpen(false)}
          onSuccess={() => {
            // Reload token data
            window.location.reload();
          }}
        />
      )}

      {/* List for Sale Modal */}
      {listModalOpen && (
        <ListForSaleModal
          tokenId={token.id}
          tokenTitle={token.listing.title}
          tokenNumber={token.tokenNumber}
          isOpen={listModalOpen}
          onClose={() => setListModalOpen(false)}
          onSuccess={() => {
            // Reload token data
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}

