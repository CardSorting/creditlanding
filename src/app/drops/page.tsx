import type { Metadata } from 'next';
import Drops from '@/components/pages/Drops';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/drops';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function DropsPage() {
  return protectComponent(routePath, <Drops />);
}