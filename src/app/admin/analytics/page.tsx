import type { Metadata } from 'next';
import AdminAnalytics from '../../../pages/AdminAnalytics';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/admin/analytics';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminAnalyticsPage() {
  return protectComponent(routePath, <AdminAnalytics />);
}