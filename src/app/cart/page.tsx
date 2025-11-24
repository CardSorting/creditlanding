import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Cart from '../../pages/Cart';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: 'Shopping Cart | GALX',
  description: 'Review your cart items before checkout.',
  robots: {
    index: false,
    follow: false,
  },
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for cart
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function CartPage() {
  return (
    <ProtectedRoute>
      <Cart />
    </ProtectedRoute>
  );
}

