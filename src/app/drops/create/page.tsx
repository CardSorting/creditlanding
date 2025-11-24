'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import DropsCreate from '../../../pages/DropsCreate';

export default function DropsCreatePage() {
  return (
    <ProtectedRoute>
      <DropsCreate />
    </ProtectedRoute>
  );
}

