'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import OrderDecal from '../../../pages/OrderDecal';

export default function OrderDecalPage({ params }: { params: { setId: string } }) {
  return (
    <ProtectedRoute>
      <OrderDecal setId={params.setId} />
    </ProtectedRoute>
  );
}

