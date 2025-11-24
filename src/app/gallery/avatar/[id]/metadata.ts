import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface AvatarDetailParams extends Record<string, string | string[]> {
  id: string;
}

/**
 * Generate metadata for avatar detail pages
 */
export async function generateMetadata({ params }: PageProps<AvatarDetailParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { id } = resolvedParams;
  
  return {
    title: `Avatar #${id} | GALX Gallery`,
    description: `View avatar ${id} in the GALX gallery`,
    robots: {
      index: true,
      follow: true,
    },
  };
}
