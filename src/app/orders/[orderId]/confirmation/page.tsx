'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import OrderConfirmation from '../../../../pages/OrderConfirmation';

export default function OrderConfirmationPage({ params }: { params: { orderId: string } }) {
  return (
    <ProtectedRoute>
      <OrderConfirmation orderId={params.orderId} />
    </ProtectedRoute>
  );
}

