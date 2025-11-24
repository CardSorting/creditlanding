'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import SellerDashboard from '../../pages/SellerDashboard';
import type { RouteSegmentConfig } from '@/types/next';

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function SellerDashboardPage() {
  return (
    <ProtectedRoute>
      <SellerDashboard />
    </ProtectedRoute>
  );
}
