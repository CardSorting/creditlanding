import type { Metadata } from 'next';
import TokenDetail from '../../../../pages/TokenDetail';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface TokenDetailParams extends Record<string, string | string[]> {
  tokenId: string;
}

const routePath = '/drops/collection/[tokenId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function TokenDetailPage({ params }: AsyncPageProps<TokenDetailParams>) {
  const resolvedParams = await params;
  const { tokenId } = resolvedParams;
  return protectComponent(routePath, <TokenDetail tokenId={tokenId} />);
}