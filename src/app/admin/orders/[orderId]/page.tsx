import type { Metadata } from 'next';
import AdminOrderDetail from '../../../../pages/AdminOrderDetail';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface AdminOrderDetailParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/admin/orders/[orderId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function AdminOrderDetailPage({ params }: AsyncPageProps<AdminOrderDetailParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <AdminOrderDetail orderId={orderId} />);
}