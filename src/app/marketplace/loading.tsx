import { GridSkeleton } from '@/lib/suspense-utils';

/**
 * Marketplace loading component
 * Shown while marketplace data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function MarketplaceLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <div className="h-4 bg-gray-800 rounded w-1/2 animate-pulse" />
      </div>
      
      {/* Filters skeleton */}
      <div className="flex gap-4 mb-6">
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
      </div>
      
      {/* Grid skeleton */}
      <GridSkeleton count={9} />
    </div>
  );
}

