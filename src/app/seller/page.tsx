'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import SellerDashboard from '../../pages/SellerDashboard';

export default function SellerDashboardPage() {
  return (
    <ProtectedRoute>
      <SellerDashboard />
    </ProtectedRoute>
  );
}

