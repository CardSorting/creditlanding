/**
 * Drops Create Page
 * Server Component wrapper for DropsCreate client component
 * This allows route segment configs to be exported properly
 */
import { ProtectedRoute } from '../../../components/ProtectedRoute';
import DropsCreate from '../../../pages/DropsCreate';
import type { RouteSegmentConfig } from '@/types/next';

// Route segment config for Next.js optimization
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

/**
 * Server Component wrapper
 * ProtectedRoute is a client component, but the page itself is a server component
 * This allows route segment configs to be exported properly
 */
export default function DropsCreatePage() {
  return (
    <ProtectedRoute>
      <DropsCreate />
    </ProtectedRoute>
  );
}
