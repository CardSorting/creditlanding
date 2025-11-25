import type { Metadata } from 'next';
import OrderDecal from '@/components/pages/OrderDecal';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface OrderDecalParams extends Record<string, string | string[]> {
  setId: string;
}

const routePath = '/order/[setId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function OrderDecalPage({ params }: AsyncPageProps<OrderDecalParams>) {
  const resolvedParams = await params;
  const { setId } = resolvedParams;
  return protectComponent(routePath, <OrderDecal setId={setId} />);
}