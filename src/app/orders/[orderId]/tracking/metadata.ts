import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface OrderTrackingParams extends Record<string, string | string[]> {
  orderId: string;
}

/**
 * Generate metadata for order tracking pages
 */
export async function generateMetadata({ params }: PageProps<OrderTrackingParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { orderId } = resolvedParams;
  
  return {
    title: `Order #${orderId} Tracking | GALX`,
    description: `Track your order ${orderId}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}
