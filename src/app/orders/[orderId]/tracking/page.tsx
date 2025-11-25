import type { Metadata } from 'next';
import OrderTracking from '@/components/pages/OrderTracking';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface OrderTrackingParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/orders/[orderId]/tracking';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function OrderTrackingPage({ params }: AsyncPageProps<OrderTrackingParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <OrderTracking orderId={orderId} />);
}