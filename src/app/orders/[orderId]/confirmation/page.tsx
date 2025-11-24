'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import OrderConfirmation from '../../../../pages/OrderConfirmation';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface OrderConfirmationParams {
  orderId: string;
}

// Export metadata generator
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for order confirmations
export const dynamicParams = true;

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

