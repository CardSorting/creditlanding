'use client';

import AdminOrderDetail from '../../../../pages/AdminOrderDetail';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface AdminOrderDetailParams extends Record<string, string | string[]> {
  orderId: string;
}

// Export metadata generator
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for admin pages
export const dynamicParams = true;

export default function AdminOrderDetailPage({ params }: PageProps<AdminOrderDetailParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { orderId } = resolvedParams;
  
  return <AdminOrderDetail orderId={orderId} />;
}

