import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Admin loading component
 * Shown while admin dashboard data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function AdminLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Stats grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-2" />
            <div className="h-8 bg-gray-700 rounded w-3/4" />
          </div>
        ))}
      </div>
      
      {/* Main content skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4" />
          <ContentSkeleton lines={6} />
        </div>
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4" />
          <ContentSkeleton lines={6} />
        </div>
      </div>
    </div>
  );
}

