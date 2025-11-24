import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Gallery loading component
 * Shown while gallery data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function GalleryLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Gallery grid skeleton */}
      <div className="mb-6">
        {/* Filter tabs skeleton */}
        <div className="flex gap-4 mb-6">
          <div className="h-10 bg-gray-800 rounded w-24 animate-pulse" />
          <div className="h-10 bg-gray-800 rounded w-24 animate-pulse" />
          <div className="h-10 bg-gray-800 rounded w-24 animate-pulse" />
        </div>
        
        {/* Grid skeleton */}
        <GridSkeleton count={12} />
      </div>
    </div>
  );
}

