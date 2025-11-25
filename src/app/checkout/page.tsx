import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import CheckoutWrapper from '@/components/client-page-wrappers/CheckoutWrapper';

const routePath = '/checkout';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  return protectComponent(routePath, <CheckoutWrapper />);
}
