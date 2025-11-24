import { ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Cart loading component
 * Shown while cart data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function CartLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
      </div>
      
      {/* Cart items skeleton */}
      <div className="space-y-4 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="flex gap-4">
              <div className="h-24 w-24 bg-gray-700 rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-700 rounded w-1/2" />
                <div className="h-4 bg-gray-700 rounded w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Summary skeleton */}
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <ContentSkeleton lines={4} />
      </div>
    </div>
  );
}

