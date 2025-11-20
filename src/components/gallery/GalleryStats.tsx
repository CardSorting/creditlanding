/**
 * Gallery statistics display component
 */

import { ImageIcon, Layers, Zap } from 'lucide-react';
import { UserDesignStats } from '../../services/userDesigns';
import { SkeletonStatsCard } from './SkeletonStatsCard';

interface GalleryStatsProps {
  stats: UserDesignStats | null;
  loading: boolean;
}

export const GalleryStats = ({ stats, loading }: GalleryStatsProps) => {
  if (loading && !stats) {
    return (
      <div className="mb-4 sm:mb-6 md:mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <SkeletonStatsCard delay={0} />
        <SkeletonStatsCard delay={50} />
        <SkeletonStatsCard delay={100} />
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="mb-4 sm:mb-6 md:mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 animate-materialize">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-indigo-500/20 rounded-lg shrink-0">
            <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm text-slate-400 mb-0.5 sm:mb-1">Total Designs</p>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">{stats.totalDesigns}</p>
          </div>
        </div>
      </div>
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 animate-materialize" style={{ animationDelay: '50ms' }}>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-indigo-500/20 rounded-lg shrink-0">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm text-slate-400 mb-0.5 sm:mb-1">Alpha Variants</p>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">{stats.alphaCount}</p>
          </div>
        </div>
      </div>
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 animate-materialize" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-fuchsia-500/20 rounded-lg shrink-0">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-fuchsia-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm text-slate-400 mb-0.5 sm:mb-1">Beta Variants</p>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">{stats.betaCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

