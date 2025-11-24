import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Drops from '../../pages/Drops';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: 'NFT Drops | GALX',
  description: 'Discover exclusive NFT drops and limited edition collections.',
  keywords: ['NFT drops', 'limited edition', 'collections'],
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // Revalidate every 5 minutes
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-cache';

export default function DropsPage() {
  return (
    <ProtectedRoute>
      <Drops />
    </ProtectedRoute>
  );
}

