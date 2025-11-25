'use client';

import dynamic from 'next/dynamic';

const AdminReports = dynamic(() => import('@/components/pages/AdminReports'), {
  ssr: false,
});

export default function AdminReportsWrapper() {
  return <AdminReports />;
}

