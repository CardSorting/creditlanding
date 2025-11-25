import type { Metadata } from 'next';
import DropsCreate from '@/components/pages/DropsCreate';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/drops/create';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function DropsCreatePage() {
  return protectComponent(routePath, <DropsCreate />);
}