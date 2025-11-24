import { ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Checkout loading component
 * Shown while checkout data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function CheckoutLoading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4 animate-pulse" />
      </div>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Order summary skeleton */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/2 mb-4" />
            <ContentSkeleton lines={4} />
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/2 mb-4" />
            <ContentSkeleton lines={3} />
          </div>
        </div>
        
        {/* Payment form skeleton */}
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/2 mb-4" />
          <div className="space-y-4">
            <div className="h-10 bg-gray-700 rounded" />
            <div className="h-10 bg-gray-700 rounded" />
            <div className="h-10 bg-gray-700 rounded" />
            <div className="h-12 bg-gray-700 rounded mt-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

