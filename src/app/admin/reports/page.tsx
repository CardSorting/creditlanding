import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import AdminReportsWrapper from '@/components/client-page-wrappers/AdminReportsWrapper';

const routePath = '/admin/reports';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminReportsPage() {
  return protectComponent(routePath, <AdminReportsWrapper />);
}