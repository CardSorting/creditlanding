import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const Cart = dynamicImport(() => import('../../pages/Cart'), {
  ssr: false,
});

const routePath = '/cart';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function CartPage() {
  return protectComponent(routePath, <Cart />);
}