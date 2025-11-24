import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Avatar Marketplace loading component
 * Shown while avatar marketplace data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function AvatarMarketplaceLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4 animate-pulse" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Search and filters skeleton */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <div className="h-10 bg-gray-800 rounded flex-1 min-w-[200px] animate-pulse" />
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
        <div className="h-10 bg-gray-800 rounded w-32 animate-pulse" />
      </div>
      
      {/* Avatar grid skeleton */}
      <GridSkeleton count={12} />
    </div>
  );
}

