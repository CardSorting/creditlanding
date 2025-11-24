import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import PersonalGallery from '../../pages/PersonalGallery';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.gallery,
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0; // Always fresh for user gallery
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function GalleryPage() {
  return (
    <ProtectedRoute>
      <PersonalGallery />
    </ProtectedRoute>
  );
}

