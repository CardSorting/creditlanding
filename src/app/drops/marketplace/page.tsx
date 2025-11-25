import type { Metadata } from 'next';
import SecondaryMarketplace from '@/components/pages/SecondaryMarketplace';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/drops/marketplace';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function SecondaryMarketplacePage() {
  return protectComponent(routePath, <SecondaryMarketplace />);
}