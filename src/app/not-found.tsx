import Link from 'next/link';
import type { Metadata } from 'next';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: '404 - Page Not Found | GALX',
  description: 'The page you are looking for could not be found.',
  robots: {
    index: false,
    follow: false,
  },
};

// Route segment config for 404 page
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-static';
export const revalidate: RouteSegmentConfig['revalidate'] = false; // Static 404 page

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#030510] text-[#f2f5ff] px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <h1 className="text-8xl font-bold mb-4 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            404
          </h1>
          <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
        </div>
        <p className="text-lg mb-8 text-gray-400">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
          >
            Go home
          </Link>
          <Link
            href="/support"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
          >
            Get help
          </Link>
        </div>
      </div>
    </div>
  );
}

