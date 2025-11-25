import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import AdminAnalyticsWrapper from '@/components/client-page-wrappers/AdminAnalyticsWrapper';

const routePath = '/admin/analytics';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AdminAnalyticsPage() {
  return protectComponent(routePath, <AdminAnalyticsWrapper />);
}