import { Sparkles, TrendingUp, Users, Package } from 'lucide-react';

interface RecommendationBadgeProps {
  type: 'collaborative' | 'content' | 'hybrid' | 'trending';
  reason: string;
  score?: number;
  className?: string;
}

const typeConfig = {
  hybrid: {
    icon: Sparkles,
    color: 'indigo',
    label: 'Recommended',
  },
  collaborative: {
    icon: Users,
    color: 'fuchsia',
    label: 'Similar Users',
  },
  content: {
    icon: Package,
    color: 'emerald',
    label: 'Similar Items',
  },
  trending: {
    icon: TrendingUp,
    color: 'amber',
    label: 'Trending',
  },
};

export function RecommendationBadge({ type, reason, score, className = '' }: RecommendationBadgeProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full bg-${config.color}-500/20 px-2.5 py-1 text-xs font-semibold text-${config.color}-200 ring-1 ring-${config.color}-400/40 backdrop-blur-sm ${className}`}
      title={score !== undefined ? `Match score: ${Math.round(score * 100)}%` : reason}
    >
      <Icon className={`h-3 w-3 text-${config.color}-300`} />
      <span className="truncate max-w-[120px]">{reason}</span>
      {score !== undefined && (
        <span className={`text-${config.color}-300/70`}>
          {Math.round(score * 100)}%
        </span>
      )}
    </div>
  );
}

