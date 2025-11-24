import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Checkout from '../../pages/Checkout';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: 'Checkout | GALX',
  description: 'Complete your order and purchase.',
  robots: {
    index: false,
    follow: false,
  },
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for checkout
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  );
}

