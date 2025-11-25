import type { Metadata } from 'next';
import AdminSettings from '@/components/pages/AdminSettings';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/admin/settings';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminSettingsPage() {
  return protectComponent(routePath, <AdminSettings />);
}