'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import Credits from '../../pages/Credits';

export default function CreditsPage() {
  return (
    <ProtectedRoute>
      <Credits />
    </ProtectedRoute>
  );
}

