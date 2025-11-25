import type { Metadata } from 'next';
import AvatarMarketplace from '../../pages/AvatarMarketplace';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/avatarmarketplace';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function AvatarMarketplacePage() {
  return protectComponent(routePath, <AvatarMarketplace />);
}