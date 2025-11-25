import type { Metadata } from 'next';
import CardDesigner from '@/components/pages/CardDesigner';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/designer';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function DesignerPage() {
  return protectComponent(routePath, <CardDesigner />);
}