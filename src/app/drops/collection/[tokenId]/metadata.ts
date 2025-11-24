import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface TokenDetailParams extends Record<string, string | string[]> {
  tokenId: string;
}

/**
 * Generate metadata for token detail pages
 */
export async function generateMetadata({ params }: PageProps<TokenDetailParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { tokenId } = resolvedParams;
  
  return {
    title: `Drop Collection #${tokenId} | GALX`,
    description: `View details for drop collection token ${tokenId}`,
    robots: {
      index: true,
      follow: true,
    },
  };
}
