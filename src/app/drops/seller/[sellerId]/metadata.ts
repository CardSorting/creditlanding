import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface SellerDropsParams extends Record<string, string | string[]> {
  sellerId: string;
}

/**
 * Generate metadata for seller drops pages
 */
export async function generateMetadata({ params }: PageProps<SellerDropsParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { sellerId } = resolvedParams;
  
  return {
    title: `Seller ${sellerId} Drops | GALX`,
    description: `View drops by seller ${sellerId}`,
    robots: {
      index: true,
      follow: true,
    },
  };
}
