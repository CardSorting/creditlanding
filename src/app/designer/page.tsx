'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import CardDesigner from '../../pages/CardDesigner';

export default function DesignerPage() {
  return (
    <ProtectedRoute>
      <CardDesigner />
    </ProtectedRoute>
  );
}

