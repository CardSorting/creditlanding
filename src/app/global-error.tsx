'use client';

/**
 * Global error boundary component
 * Handles errors in the root layout
 * Must include <html> and <body> tags
 * 
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/global-error
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#030510] text-[#f2f5ff] px-4">
          <div className="max-w-md w-full text-center">
            <div className="mb-6">
              <div className="text-6xl mb-4">💥</div>
              <h1 className="text-4xl font-bold mb-4">Critical Error</h1>
            </div>
            <p className="text-lg mb-4 text-gray-400">
              A critical application error occurred. Please refresh the page.
            </p>
            {error.digest && (
              <p className="text-sm text-gray-500 mb-8">
                Error ID: {error.digest}
              </p>
            )}
            <div className="flex gap-4 justify-center">
              <button
                onClick={reset}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors"
              >
                Try again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
              >
                Go home
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

