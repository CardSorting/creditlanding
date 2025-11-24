'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import OrderConfirmation from '../../../../pages/OrderConfirmation';
import type { PageProps } from '@/types/next';
import { use } from 'react';

interface OrderConfirmationParams {
  orderId: string;
}

export default function OrderConfirmationPage({ params }: PageProps<OrderConfirmationParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { orderId } = resolvedParams;
  
  return (
    <ProtectedRoute>
      <OrderConfirmation orderId={orderId} />
    </ProtectedRoute>
  );
}

