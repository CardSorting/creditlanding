import type { Metadata } from 'next';
import Checkout from '../../pages/Checkout';
import { getMetadataForRoute, getConfigForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { RouteSegmentConfig } from '@/types/next';

const routePath = '/checkout';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const fetchCache: RouteSegmentConfig['fetchCache'] = routeConfig.fetchCache;

export default function CheckoutPage() {
  return protectComponent(routePath, <Checkout />);
}
