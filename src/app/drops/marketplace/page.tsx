'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import SecondaryMarketplace from '../../../pages/SecondaryMarketplace';

export default function SecondaryMarketplacePage() {
  return (
    <ProtectedRoute>
      <SecondaryMarketplace />
    </ProtectedRoute>
  );
}

