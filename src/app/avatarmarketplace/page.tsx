/**
 * Avatar Marketplace Page
 * Server Component wrapper for AvatarMarketplace client component
 * This allows route segment configs to be exported properly
 */
import { ProtectedRoute } from '../../components/ProtectedRoute';
import AvatarMarketplace from '../../pages/AvatarMarketplace';
import type { RouteSegmentConfig } from '@/types/next';

// Route segment config for Next.js optimization
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // Revalidate every 5 minutes
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-cache';

/**
 * Server Component wrapper
 * ProtectedRoute is a client component, but the page itself is a server component
 * This allows route segment configs to be exported properly
 */
export default function AvatarMarketplacePage() {
  return (
    <ProtectedRoute>
      <AvatarMarketplace />
    </ProtectedRoute>
  );
}

