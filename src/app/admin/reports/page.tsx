import type { Metadata } from 'next';
import AdminReports from '../../../pages/AdminReports';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/admin/reports';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminReportsPage() {
  return protectComponent(routePath, <AdminReports />);
}