'use client';

import type { Metadata } from 'next';
import { ProtectedRoute } from '../../../components/ProtectedRoute';
import DropsCreate from '../../../pages/DropsCreate';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

// Note: Metadata cannot be exported from client components
// This is handled by the parent layout or a server component wrapper
// For now, metadata is handled at the layout level

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function DropsCreatePage() {
  return (
    <ProtectedRoute>
      <DropsCreate />
    </ProtectedRoute>
  );
}
