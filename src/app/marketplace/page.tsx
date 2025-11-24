import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Marketplace from '../../pages/Marketplace';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.marketplace,
};

// Route segment config for marketplace
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // Revalidate every 5 minutes
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store'; // Always fetch fresh data

/**
 * Marketplace page - Server Component wrapper
 * ProtectedRoute is a client component, but the page itself can be a server component
 * This allows metadata to be exported properly
 */
export default function MarketplacePage() {
  return (
    <ProtectedRoute>
      <Marketplace />
    </ProtectedRoute>
  );
}

