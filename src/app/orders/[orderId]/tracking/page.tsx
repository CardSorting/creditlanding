'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import OrderTracking from '../../../../pages/OrderTracking';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface OrderTrackingParams {
  orderId: string;
}

// Export metadata generator
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 30; // Revalidate every 30 seconds for tracking updates
export const dynamicParams = true;

export default function OrderTrackingPage({ params }: PageProps<OrderTrackingParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { orderId } = resolvedParams;
  
  return (
    <ProtectedRoute>
      <OrderTracking orderId={orderId} />
    </ProtectedRoute>
  );
}

