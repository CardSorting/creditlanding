'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import PersonalGallery from '../../pages/PersonalGallery';

export default function GalleryPage() {
  return (
    <ProtectedRoute>
      <PersonalGallery />
    </ProtectedRoute>
  );
}

