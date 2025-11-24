import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface AdminOrderDetailParams extends Record<string, string | string[]> {
  orderId: string;
}

/**
 * Generate metadata for admin order detail pages
 */
export async function generateMetadata({ params }: PageProps<AdminOrderDetailParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { orderId } = resolvedParams;
  
  return {
    title: `Admin - Order #${orderId} | GALX`,
    description: `Admin view for order ${orderId}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

