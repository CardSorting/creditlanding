import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import OrderHistory from '../../pages/OrderHistory';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: 'My Orders | GALX',
  description: 'View your order history and track shipments.',
  robots: {
    index: false,
    follow: false,
  },
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrderHistory />
    </ProtectedRoute>
  );
}

