'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import DropCollection from '../../../pages/DropCollection';

export default function DropCollectionPage() {
  return (
    <ProtectedRoute>
      <DropCollection />
    </ProtectedRoute>
  );
}

