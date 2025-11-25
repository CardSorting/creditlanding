import type { Metadata } from 'next';
import ArticleDetail from '../../../../../pages/ArticleDetail';
import { getConfigForRoute, getMetadataForRoute } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';

interface ArticleDetailParams extends Record<string, string | string[]> {
  id: string;
}

const routePath = '/support/article/[id]';

export const metadata: Metadata = getMetadataForRoute(routePath);

const routeConfig = getConfigForRoute(routePath);

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const dynamicParams = routeConfig.dynamicParams;

export default async function ArticleDetailPage({ params }: AsyncPageProps<ArticleDetailParams>) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  return <ArticleDetail id={id} />;
}