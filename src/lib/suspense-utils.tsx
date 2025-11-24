/**
 * Suspense Utilities for Next.js
 * 
 * Provides utilities for creating Suspense boundaries and streaming components
 * 
 * @see https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming
 */

import { Suspense, type ReactNode } from 'react';

/**
 * Default loading fallback component
 */
function DefaultLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[200px] bg-[#030510]">
      <div className="flex flex-col items-center gap-4">
        <div className="logo-glyph animate-spin" />
        <p className="text-[#f2f5ff] text-sm font-medium">Loading...</p>
      </div>
    </div>
  );
}

/**
 * Create a Suspense boundary wrapper
 */
export function SuspenseBoundary({
  children,
  fallback,
  fallbackClassName,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  fallbackClassName?: string;
}) {
  return (
    <Suspense fallback={fallback || <DefaultLoadingFallback />}>
      {children}
    </Suspense>
  );
}

/**
 * Wrapper for async Server Components that need Suspense
 * Use this when you have async Server Components that fetch data
 */
export function AsyncComponentWrapper({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <SuspenseBoundary fallback={fallback}>{children}</SuspenseBoundary>;
}

/**
 * Loading skeleton component for specific content types
 */
export function ContentSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-gray-700 rounded"
          style={{ width: i === lines - 1 ? '75%' : '100%' }}
        />
      ))}
    </div>
  );
}

/**
 * Card skeleton for marketplace/drops listings
 */
export function CardSkeleton() {
  return (
    <div className="bg-gray-800 rounded-lg p-4 animate-pulse">
      <div className="h-48 bg-gray-700 rounded mb-4" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-700 rounded w-3/4" />
        <div className="h-4 bg-gray-700 rounded w-1/2" />
      </div>
    </div>
  );
}

/**
 * Grid skeleton for multiple cards
 */
export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

