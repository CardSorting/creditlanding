import type { Metadata } from 'next';
import SellerDrops from '../../../../pages/SellerDrops';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface SellerDropsParams extends Record<string, string | string[]> {
  sellerId: string;
}

const routePath = '/drops/seller/[sellerId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function SellerDropsPage({ params }: AsyncPageProps<SellerDropsParams>) {
  const resolvedParams = await params;
  const { sellerId } = resolvedParams;
  return protectComponent(routePath, <SellerDrops sellerId={sellerId} />);
}