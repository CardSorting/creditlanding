import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const Credits = dynamicImport(() => import('../../pages/Credits'), {
  ssr: false,
});

const routePath = '/credits';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useWallet
export const dynamic = 'force-dynamic';

export default function CreditsPage() {
  return protectComponent(routePath, <Credits />);
}