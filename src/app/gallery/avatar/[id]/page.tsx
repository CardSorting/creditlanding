'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import AvatarDetail from '../../../../pages/AvatarDetail';

export default function AvatarDetailPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <AvatarDetail id={params.id} />
    </ProtectedRoute>
  );
}

