'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import SecondaryMarketplace from '../../../pages/SecondaryMarketplace';
import type { RouteSegmentConfig } from '@/types/next';

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 60;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-cache';

export default function SecondaryMarketplacePage() {
  return (
    <ProtectedRoute>
      <SecondaryMarketplace />
    </ProtectedRoute>
  );
}
