import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const AdminReports = dynamicImport(() => import('../../../pages/AdminReports'), {
  ssr: false,
});

const routePath = '/admin/reports';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminReportsPage() {
  return protectComponent(routePath, <AdminReports />);
}