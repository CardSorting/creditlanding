import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';
import { generateArticleMetadata } from '@/lib/generate-metadata';

interface ArticleDetailParams extends Record<string, string | string[]> {
  id: string;
}

/**
 * Generate metadata for article detail pages
 * This is a separate file because the page component is a client component
 */
export async function generateMetadata({ params }: PageProps<ArticleDetailParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { id } = resolvedParams;
  
  return generateArticleMetadata(id);
}

