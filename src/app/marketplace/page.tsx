'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import Marketplace from '../../pages/Marketplace';

export default function MarketplacePage() {
  return (
    <ProtectedRoute>
      <Marketplace />
    </ProtectedRoute>
  );
}

