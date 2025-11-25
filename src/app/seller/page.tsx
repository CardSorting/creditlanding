import type { Metadata } from 'next';
import SellerDashboard from '@/components/pages/SellerDashboard';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/seller';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function SellerDashboardPage() {
  return protectComponent(routePath, <SellerDashboard />);
}