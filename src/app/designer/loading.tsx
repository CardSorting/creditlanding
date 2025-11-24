import { GridSkeleton, ContentSkeleton } from '@/lib/suspense-utils';

/**
 * Designer loading component
 * Shown while designer interface data is being fetched
 * Uses Next.js Suspense automatically with proper skeleton UI
 */
export default function DesignerLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        {/* Header skeleton */}
        <div className="h-8 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <ContentSkeleton lines={1} />
      </div>
      
      {/* Toolbar skeleton */}
      <div className="flex gap-4 mb-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 bg-gray-800 rounded w-24 animate-pulse" />
        ))}
      </div>
      
      {/* Canvas area skeleton */}
      <div className="bg-gray-800 rounded-lg p-8 mb-6 animate-pulse">
        <div className="aspect-square bg-gray-700 rounded flex items-center justify-center">
          <div className="h-16 w-16 bg-gray-600 rounded-full" />
        </div>
      </div>
      
      {/* Templates grid skeleton */}
      <div>
        <div className="h-6 bg-gray-800 rounded w-1/4 mb-4 animate-pulse" />
        <GridSkeleton count={6} />
      </div>
    </div>
  );
}

