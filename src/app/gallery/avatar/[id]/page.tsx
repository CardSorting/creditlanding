import type { Metadata } from 'next';
import AvatarDetail from '../../../../pages/AvatarDetail';
import { getConfigForRoute, getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface AvatarDetailParams extends Record<string, string | string[]> {
  id: string;
}

const routePath = '/gallery/avatar/[id]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function AvatarDetailPage({ params }: AsyncPageProps<AvatarDetailParams>) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  return protectComponent(routePath, <AvatarDetail id={id} />);
}