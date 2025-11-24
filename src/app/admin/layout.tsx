'use client';

import { ProtectedRoute } from '../../components/ProtectedRoute';
import { AdminLayout } from '../../components/admin/AdminLayout';

export default function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requireRole="admin">
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

