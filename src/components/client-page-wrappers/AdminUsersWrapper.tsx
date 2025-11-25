'use client';

import dynamic from 'next/dynamic';

const AdminUsers = dynamic(() => import('@/components/pages/AdminUsers'), {
  ssr: false,
});

export default function AdminUsersWrapper() {
  return <AdminUsers />;
}

