'use client';

import dynamic from 'next/dynamic';

const AdminDashboard = dynamic(() => import('@/components/pages/AdminDashboard'), {
  ssr: false,
});

export default function AdminDashboardWrapper() {
  return <AdminDashboard />;
}

