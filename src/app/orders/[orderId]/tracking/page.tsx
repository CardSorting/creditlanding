import type { Metadata } from 'next';
import OrderTracking from '../../../../pages/OrderTracking';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface OrderTrackingParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/orders/[orderId]/tracking';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function OrderTrackingPage({ params }: AsyncPageProps<OrderTrackingParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <OrderTracking orderId={orderId} />);
}