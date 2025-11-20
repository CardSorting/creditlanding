/**
 * Skeleton loading card component for gallery
 */

export const SkeletonCard = ({ index }: { index: number }) => {
  return (
    <div 
      className="animate-materialize"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10 bg-slate-900 aspect-[4/3] w-full">
        {/* Placeholder content with gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-800/30 to-slate-900/50">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-slate-700/30 border-2 border-slate-700/50"></div>
          </div>
        </div>
        
        {/* Shimmer overlay */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        
        {/* Variant badge skeleton */}
        <div className="absolute top-3 left-3 z-50 w-16 h-6 rounded-lg bg-slate-800/70 border border-slate-700/50 backdrop-blur-sm overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
        </div>
      </div>
      
      {/* Card info skeleton */}
      <div className="mt-4 space-y-2 min-h-[60px]">
        <div className="relative h-5 w-3/4 rounded bg-slate-800/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        <div className="relative h-3 w-1/2 rounded bg-slate-800/30 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
        </div>
      </div>
    </div>
  );
};

