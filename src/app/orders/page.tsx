import type { Metadata } from 'next';
import OrderHistory from '@/components/pages/OrderHistory';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/orders';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function OrdersPage() {
  return protectComponent(routePath, <OrderHistory />);
}