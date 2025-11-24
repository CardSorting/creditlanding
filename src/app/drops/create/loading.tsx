import { ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Drops Create loading component
 * Shown while drop creator interface is loading
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function DropsCreateLoading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4 animate-pulse" />
        <ContentSkeleton lines={1} />
      </div>
      
      {/* Form skeleton */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left column - Form fields */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/3 mb-4" />
            <div className="space-y-4">
              <div className="h-10 bg-gray-700 rounded" />
              <div className="h-24 bg-gray-700 rounded" />
              <div className="h-10 bg-gray-700 rounded" />
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/3 mb-4" />
            <ContentSkeleton lines={4} />
          </div>
        </div>
        
        {/* Right column - Preview */}
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4" />
          <div className="aspect-square bg-gray-700 rounded flex items-center justify-center">
            <div className="h-16 w-16 bg-gray-600 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

