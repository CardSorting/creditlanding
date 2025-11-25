import type { Metadata } from 'next';
import OrderConfirmation from '@/components/pages/OrderConfirmation';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface OrderConfirmationParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/orders/[orderId]/confirmation';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function OrderConfirmationPage({ params }: AsyncPageProps<OrderConfirmationParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <OrderConfirmation orderId={orderId} />);
}