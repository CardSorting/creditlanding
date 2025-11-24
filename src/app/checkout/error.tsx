'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import type { RouteSegmentConfig } from '@/types/next';

export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Checkout error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#030510] text-[#f2f5ff] px-4">
      <div className="max-w-md w-full text-center">
        <h2 className="text-2xl font-bold mb-4">Checkout error</h2>
        <p className="text-gray-400 mb-6">{error.message || 'An error occurred during checkout'}</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
          >
            Try again
          </button>
          <Link
            href="/cart"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
          >
            Back to cart
          </Link>
        </div>
      </div>
    </div>
  );
}

