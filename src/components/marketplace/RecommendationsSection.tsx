'use client';

import { useEffect, useState } from 'react';
import { Sparkles, TrendingUp, Users, Package, AlertCircle } from 'lucide-react';
import { fetchRecommendations, ListingRecommendation } from '../../services/cardMarketplace';
import { CardListingCard } from './CardListingCard';
import { RecommendationBadge } from './RecommendationBadge';
import { ListingSkeleton } from '../common/ListingSkeleton';

interface RecommendationsSectionProps {
  userId?: string;
  listingId?: string;
  walletBalance: number;
  onPurchase: (listingId: string) => void;
  purchaseTarget: string | null;
  onTagClick?: (tagName: string) => void;
  limit?: number;
  showTitle?: boolean;
  type?: 'hybrid' | 'collaborative' | 'trending' | 'personalized';
}

const typeConfig = {
  hybrid: {
    icon: Sparkles,
    title: 'Recommended for You',
    description: 'Personalized recommendations based on your preferences',
    iconClass: 'text-indigo-300',
    bgClass: 'bg-indigo-500/20',
    ringClass: 'ring-indigo-400/30',
    textClass: 'text-indigo-200',
  },
  collaborative: {
    icon: Users,
    title: 'Similar Users Also Bought',
    description: 'Based on users with similar purchase history',
    iconClass: 'text-fuchsia-300',
    bgClass: 'bg-fuchsia-500/20',
    ringClass: 'ring-fuchsia-400/30',
    textClass: 'text-fuchsia-200',
  },
  trending: {
    icon: TrendingUp,
    title: 'Trending Now',
    description: 'Popular listings based on recent sales',
    iconClass: 'text-amber-300',
    bgClass: 'bg-amber-500/20',
    ringClass: 'ring-amber-400/30',
    textClass: 'text-amber-200',
  },
  personalized: {
    icon: Package,
    title: 'Personalized Picks',
    description: 'Curated based on your preferences',
    iconClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/20',
    ringClass: 'ring-emerald-400/30',
    textClass: 'text-emerald-200',
  },
};

export function RecommendationsSection({
  userId,
  listingId,
  walletBalance,
  onPurchase,
  purchaseTarget,
  onTagClick,
  limit = 6,
  showTitle = true,
  type = 'hybrid',
}: RecommendationsSectionProps) {
  const [recommendations, setRecommendations] = useState<ListingRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId && type !== 'trending') {
      setLoading(false);
      return;
    }

    const loadRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchRecommendations({
          listingId,
          type,
          limit,
        });
        setRecommendations(response.recommendations || []);
      } catch (err) {
        console.error('Failed to load recommendations:', err);
        setError('Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };

    loadRecommendations();
  }, [userId, listingId, type, limit]);

  const config = typeConfig[type];
  const Icon = config.icon;

  if (!userId && type !== 'trending') {
    return null;
  }

  if (loading) {
    return (
      <section className="mt-12">
        {showTitle && (
          <div className="mb-6 flex items-center gap-3">
            <div className={`rounded-xl ${config.bgClass} p-2 ring-1 ${config.ringClass}`}>
              <Icon className={`h-5 w-5 ${config.iconClass}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{config.title}</h3>
              <p className="text-sm text-slate-400">{config.description}</p>
            </div>
          </div>
        )}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(limit)].map((_, i) => (
            <ListingSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mt-12">
        {showTitle && (
          <div className="mb-6 flex items-center gap-3">
            <div className={`rounded-xl ${config.bgClass} p-2 ring-1 ${config.ringClass}`}>
              <Icon className={`h-5 w-5 ${config.iconClass}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{config.title}</h3>
              <p className="text-sm text-slate-400">{config.description}</p>
            </div>
          </div>
        )}
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-400 mb-2" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      {showTitle && (
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`rounded-xl ${config.bgClass} p-2 ring-1 ${config.ringClass}`}>
              <Icon className={`h-5 w-5 ${config.iconClass}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{config.title}</h3>
              <p className="text-sm text-slate-400">{config.description}</p>
            </div>
          </div>
          <div className="text-sm text-slate-400">
            {recommendations.length} {recommendations.length === 1 ? 'recommendation' : 'recommendations'}
          </div>
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((rec) => {
          const listing = rec.listing;
          const isOwner = listing.seller_id === userId;
          const alreadyBought = listing.purchased;
          const isOutOfStock =
            listing.stock_available !== null &&
            listing.stock_available !== undefined &&
            listing.stock_available <= 0;
          const disabled =
            isOwner ||
            !!alreadyBought ||
            isOutOfStock ||
            walletBalance < listing.price_credits;

          return (
            <div key={listing.id} className="relative">
              <CardListingCard
                listing={listing}
                isOwner={isOwner}
                alreadyBought={!!alreadyBought}
                isOutOfStock={isOutOfStock}
                disabled={disabled}
                walletBalance={walletBalance}
                onPurchase={onPurchase}
                purchaseTarget={purchaseTarget}
                onTagClick={onTagClick}
              />
              {/* Recommendation Badge */}
              <div className="absolute top-2 right-2 z-10">
                <RecommendationBadge
                  type={rec.type}
                  reason={rec.reason}
                  score={rec.score}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

