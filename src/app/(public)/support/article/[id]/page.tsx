'use client';

import ArticleDetail from '../../../../pages/ArticleDetail';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface ArticleDetailParams {
  id: string;
}

// Export metadata generator (works even with client components in Next.js 15)
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 3600; // Revalidate every hour (articles change less frequently)
export const dynamicParams = true;

export default function ArticleDetailPage({ params }: PageProps<ArticleDetailParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { id } = resolvedParams;
  
  return <ArticleDetail id={id} />;
}

