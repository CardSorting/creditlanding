'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import Drops from '../../pages/Drops';

export default function DropsPage() {
  return (
    <ProtectedRoute>
      <Drops />
    </ProtectedRoute>
  );
}

