import type { Metadata } from 'next';
import OrderDecal from '../../../pages/OrderDecal';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface OrderDecalParams extends Record<string, string | string[]> {
  setId: string;
}

const routePath = '/order/[setId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function OrderDecalPage({ params }: AsyncPageProps<OrderDecalParams>) {
  const resolvedParams = await params;
  const { setId } = resolvedParams;
  return protectComponent(routePath, <OrderDecal setId={setId} />);
}