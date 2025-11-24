import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import CardDesigner from '../../pages/CardDesigner';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.designer,
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for designer
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function DesignerPage() {
  return (
    <ProtectedRoute>
      <CardDesigner />
    </ProtectedRoute>
  );
}

