import { ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Avatar Forge Create loading component
 * Shown while avatar creator interface is loading
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function AvatarForgeCreateLoading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4 animate-pulse" />
        <ContentSkeleton lines={1} />
      </div>
      
      {/* Creator interface skeleton */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* Left sidebar - Tools */}
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/2 mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-700 rounded" />
              ))}
            </div>
          </div>
        </div>
        
        {/* Center - Canvas */}
        <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
          <div className="aspect-square bg-gray-700 rounded flex items-center justify-center">
            <div className="h-24 w-24 bg-gray-600 rounded-full" />
          </div>
          <div className="flex gap-4 mt-4">
            <div className="h-10 bg-gray-700 rounded flex-1" />
            <div className="h-10 bg-gray-700 rounded flex-1" />
          </div>
        </div>
        
        {/* Right sidebar - Properties */}
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/2 mb-4" />
            <ContentSkeleton lines={6} />
          </div>
        </div>
      </div>
    </div>
  );
}

