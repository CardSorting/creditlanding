import { ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Credits loading component
 * Shown while credits data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function CreditsLoading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4 animate-pulse" />
      </div>
      
      {/* Balance card skeleton */}
      <div className="bg-gray-800 rounded-lg p-8 mb-6 animate-pulse">
        <div className="h-12 bg-gray-700 rounded w-1/4 mb-4" />
        <div className="h-16 bg-gray-700 rounded w-1/3 mb-4" />
        <ContentSkeleton lines={2} />
      </div>
      
      {/* Transactions skeleton */}
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/4 mb-4" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex justify-between items-center p-4 bg-gray-700 rounded">
              <div className="h-4 bg-gray-600 rounded w-1/3" />
              <div className="h-4 bg-gray-600 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

