'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import OrderTracking from '../../../../pages/OrderTracking';

export default function OrderTrackingPage({ params }: { params: { orderId: string } }) {
  return (
    <ProtectedRoute>
      <OrderTracking orderId={params.orderId} />
    </ProtectedRoute>
  );
}

