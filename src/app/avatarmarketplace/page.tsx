import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const AvatarMarketplace = dynamicImport(() => import('../../pages/AvatarMarketplace'), {
  ssr: false,
});

const routePath = '/avatarmarketplace';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AvatarMarketplacePage() {
  return protectComponent(routePath, <AvatarMarketplace />);
}