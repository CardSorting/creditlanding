import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Drop Collection loading component
 * Shown while drop collection data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function DropCollectionLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Collection stats skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-2" />
            <div className="h-8 bg-gray-700 rounded w-3/4" />
          </div>
        ))}
      </div>
      
      {/* Collection grid skeleton */}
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

