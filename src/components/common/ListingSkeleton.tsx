/**
 * Shared Listing Skeleton Component
 * 
 * Generic loading skeleton for listings.
 * Used by both card and avatar marketplaces.
 */

export function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900/70 ring-1 ring-white/10 animate-pulse">
      <div className="h-48 bg-slate-800" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-6 w-24 rounded-full bg-slate-800" />
          <div className="h-4 w-16 rounded-full bg-slate-800" />
        </div>
        <div className="h-6 w-3/4 rounded bg-slate-800" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-800" />
          <div className="h-4 w-5/6 rounded bg-slate-800" />
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-full bg-slate-800" />
          <div className="h-6 w-20 rounded-full bg-slate-800" />
        </div>
        <div className="h-10 w-full rounded-xl bg-slate-800" />
      </div>
    </div>
  );
}

