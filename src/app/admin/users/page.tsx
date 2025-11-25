import type { Metadata } from 'next';
import AdminUsers from '../../../pages/AdminUsers';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/admin/users';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminUsersPage() {
  return protectComponent(routePath, <AdminUsers />);
}