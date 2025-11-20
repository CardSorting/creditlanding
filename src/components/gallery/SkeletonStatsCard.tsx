/**
 * Skeleton loading card for stats section
 */

export const SkeletonStatsCard = ({ delay = 0 }: { delay?: number }) => {
  return (
    <div 
      className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-materialize"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="relative p-2 bg-slate-800/50 rounded-lg w-9 h-9 overflow-hidden">
          <div className="w-5 h-5 rounded bg-slate-700/50"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        <div className="flex-1 space-y-2">
          <div className="relative h-4 w-24 rounded bg-slate-800/50 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          </div>
          <div className="relative h-8 w-16 rounded bg-slate-800/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

