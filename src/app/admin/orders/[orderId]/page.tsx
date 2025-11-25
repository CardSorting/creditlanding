import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

const AdminOrderDetail = dynamicImport(() => import('../../../../pages/AdminOrderDetail'), {
  ssr: false,
});

interface AdminOrderDetailParams extends Record<string, string | string[]> {
  orderId: string;
}

const routePath = '/admin/orders/[orderId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function AdminOrderDetailPage({ params }: AsyncPageProps<AdminOrderDetailParams>) {
  const resolvedParams = await params;
  const { orderId } = resolvedParams;
  return protectComponent(routePath, <AdminOrderDetail orderId={orderId} />);
}