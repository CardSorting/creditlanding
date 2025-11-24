'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import OrderDecal from '../../../pages/OrderDecal';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface OrderDecalParams {
  setId: string;
}

// Export metadata generator
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for order pages
export const dynamicParams = true;

export default function OrderDecalPage({ params }: PageProps<OrderDecalParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { setId } = resolvedParams;
  
  return (
    <ProtectedRoute>
      <OrderDecal setId={setId} />
    </ProtectedRoute>
  );
}

