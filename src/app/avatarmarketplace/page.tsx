'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import AvatarMarketplace from '../../pages/AvatarMarketplace';

export default function AvatarMarketplacePage() {
  return (
    <ProtectedRoute>
      <AvatarMarketplace />
    </ProtectedRoute>
  );
}

