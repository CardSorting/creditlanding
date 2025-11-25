import type { Metadata } from 'next';
import ArticleDetail from '../../../../../pages/ArticleDetail';
import { getMetadataForRoute } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface ArticleDetailParams extends Record<string, string | string[]> {
  id: string;
}

const routePath = '/support/article/[id]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;
export const dynamicParams = true;

export default async function ArticleDetailPage({ params }: AsyncPageProps<ArticleDetailParams>) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  return <ArticleDetail id={id} />;
}