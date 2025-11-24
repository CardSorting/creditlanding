'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import type { RouteSegmentConfig } from '@/types/next';

export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;

export default function AvatarMarketplaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Avatar marketplace error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#030510] text-[#f2f5ff] px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-4xl font-bold mb-4">Failed to Load Avatar Marketplace</h1>
        </div>
        <p className="text-lg mb-4 text-gray-400">
          {error.message || 'An error occurred while loading the avatar marketplace'}
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
          >
            Try again
          </button>
          <Link
            href="/gallery"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
          >
            Back to Gallery
          </Link>
        </div>
      </div>
    </div>
  );
}

