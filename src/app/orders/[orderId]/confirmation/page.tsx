import type { Metadata } from 'next';
import OrderConfirmation from '../../../../pages/OrderConfirmation';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface OrderConfirmationParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/orders/[orderId]/confirmation';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function OrderConfirmationPage({ params }: AsyncPageProps<OrderConfirmationParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <OrderConfirmation orderId={orderId} />);
}