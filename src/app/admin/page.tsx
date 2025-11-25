import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import AdminDashboardWrapper from '@/components/client-page-wrappers/AdminDashboardWrapper';

const routePath = '/admin';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  return protectComponent(routePath, <AdminDashboardWrapper />);
}