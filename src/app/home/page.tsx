import type { Metadata } from 'next';
import LandingPageMinimal from '@/components/pages/LandingPageMinimal';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/home';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function Home() {
  return <LandingPageMinimal />;
}