'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import TokenDetail from '../../../../pages/TokenDetail';

export default function TokenDetailPage({ params }: { params: { tokenId: string } }) {
  return (
    <ProtectedRoute>
      <TokenDetail tokenId={params.tokenId} />
    </ProtectedRoute>
  );
}

