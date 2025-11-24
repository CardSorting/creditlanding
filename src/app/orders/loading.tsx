import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Orders loading component
 * Shown while orders data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function OrdersLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Orders list skeleton */}
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="flex justify-between items-start mb-4">
              <div className="h-6 bg-gray-700 rounded w-32" />
              <div className="h-6 bg-gray-700 rounded w-24" />
            </div>
            <ContentSkeleton lines={3} />
          </div>
        ))}
      </div>
    </div>
  );
}

