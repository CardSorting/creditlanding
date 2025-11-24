import type { Metadata } from 'next';
import type { PageProps } from '@/types/next';

interface OrderConfirmationParams extends Record<string, string | string[]> {
  orderId: string;
}

/**
 * Generate metadata for order confirmation pages
 */
export async function generateMetadata({ params }: PageProps<OrderConfirmationParams>): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const { orderId } = resolvedParams;
  
  return {
    title: `Order Confirmation #${orderId} | GALX`,
    description: `Order ${orderId} has been confirmed`,
    robots: {
      index: false,
      follow: false,
    },
  };
}
