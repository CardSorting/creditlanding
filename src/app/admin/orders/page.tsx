import type { Metadata } from 'next';
import AdminOrders from '@/components/pages/AdminOrders';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/admin/orders';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminOrdersPage() {
  return protectComponent(routePath, <AdminOrders />);
}