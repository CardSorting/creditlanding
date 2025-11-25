import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import CreditsWrapper from '@/components/client-page-wrappers/CreditsWrapper';

const routePath = '/credits';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useWallet
export const dynamic = 'force-dynamic';

export default function CreditsPage() {
  return protectComponent(routePath, <CreditsWrapper />);
}