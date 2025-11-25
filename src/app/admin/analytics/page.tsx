import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const AdminAnalytics = dynamicImport(() => import('../../../pages/AdminAnalytics'), {
  ssr: false,
});

const routePath = '/admin/analytics';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminAnalyticsPage() {
  return protectComponent(routePath, <AdminAnalytics />);
}