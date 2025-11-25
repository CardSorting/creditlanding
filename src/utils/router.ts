/**
 * Router utilities for Next.js migration
 * Provides compatibility layer for react-router-dom -> Next.js migration
 */

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';

/**
 * Hook to get navigation function (replaces useNavigate from react-router-dom)
 */
export function useNavigate() {
  const router = useRouter();
  
  return (to: string | number, options?: { replace?: boolean }) => {
    if (typeof to === 'number') {
      // Handle back/forward navigation
      if (to === -1) {
        router.back();
      } else {
        router.forward();
      }
    } else {
      if (options?.replace) {
        router.replace(to);
      } else {
        router.push(to);
      }
    }
  };
}

/**
 * Hook to get current location (replaces useLocation from react-router-dom)
 */
export function useLocation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  return {
    pathname,
    search: searchParams?.toString() ? `?${searchParams.toString()}` : '',
    hash: '',
    state: null,
  };
}

/**
 * Re-export Next.js Link as compatible Link component
 */
export { Link };

/**
 * Hook to get URL search params (replaces useSearchParams from react-router-dom)
 */
export { useSearchParams };

/**
 * Hook to get route params (replaces useParams from react-router-dom)
 * Note: In Next.js, params are passed as props to page components
 */
export function useParams<T extends Record<string, string>>(): T {
  // This is a placeholder - actual params come from page props in Next.js
  // Components should receive params as props instead
  return {} as T;
}

