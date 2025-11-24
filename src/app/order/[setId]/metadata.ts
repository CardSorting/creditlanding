import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface OrderDecalParams extends Record<string, string | string[]> {
  setId: string;
}

/**
 * Generate metadata for order decal pages
 */
export async function generateMetadata({ params }: PageProps<OrderDecalParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { setId } = resolvedParams;
  
  return {
    title: `Order Design Set #${setId} | GALX`,
    description: `Order your design set ${setId}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}
