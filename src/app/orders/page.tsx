'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import OrderHistory from '../../pages/OrderHistory';

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrderHistory />
    </ProtectedRoute>
  );
}

