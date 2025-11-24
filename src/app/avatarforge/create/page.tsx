'use client';

import { ProtectedRoute } from '../../../components/ProtectedRoute';
import AvatarForge from '../../../pages/AvatarForge';

export default function AvatarForgePage() {
  return (
    <ProtectedRoute>
      <AvatarForge />
    </ProtectedRoute>
  );
}

