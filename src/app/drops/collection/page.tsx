import type { Metadata } from 'next';
import DropCollection from '@/components/pages/DropCollection';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/drops/collection';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function DropCollectionPage() {
  return protectComponent(routePath, <DropCollection />);
}