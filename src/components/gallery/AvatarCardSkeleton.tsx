/**
 * Skeleton loader for avatar cards with shimmer effect
 * Provides smooth loading experience
 */

export const AvatarCardSkeleton = ({ index }: { index: number }) => {
  return (
    <div
      className="animate-materialize h-full flex flex-col"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative flex-1">
        {/* Card Container */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900 aspect-square w-full">
          {/* Shimmer Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
          </div>

          {/* Status Badge Skeleton */}
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-50 px-2 py-1 rounded-lg bg-slate-800/50 backdrop-blur-md border border-white/10">
            <div className="h-3 w-16 bg-slate-700/50 rounded animate-pulse" />
          </div>
        </div>
      </div>

      {/* Info Skeleton */}
      <div className="mt-3 sm:mt-4 space-y-2 min-h-[60px] flex flex-col justify-between">
        <div className="h-4 sm:h-5 bg-slate-800/50 rounded animate-pulse" />
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-20 bg-slate-800/50 rounded animate-pulse" />
          <div className="h-3 w-12 bg-slate-800/50 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
};

