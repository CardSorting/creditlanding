import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Marketplace from '../../pages/Marketplace';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/marketplace';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

/**
 * Marketplace page - Server Component wrapper
 * ProtectedRoute is a client component, but the page itself can be a server component
 * This allows metadata to be exported properly
 */
export default function MarketplacePage() {
  return protectComponent(routePath, <Marketplace />);
}