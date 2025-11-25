import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const Checkout = dynamicImport(() => import('../../pages/Checkout'), {
  ssr: false,
});

const routePath = '/checkout';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  return protectComponent(routePath, <Checkout />);
}
