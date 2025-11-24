import type { Metadata } from 'next';
import { ProtectedRoute } from '../../../components/ProtectedRoute';
import AvatarForge from '../../../pages/AvatarForge';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.avatarForge,
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function AvatarForgePage() {
  return (
    <ProtectedRoute>
      <AvatarForge />
    </ProtectedRoute>
  );
}

