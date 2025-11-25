'use client';

import dynamic from 'next/dynamic';

const AdminOrderDetail = dynamic(() => import('@/components/pages/AdminOrderDetail'), {
  ssr: false,
});

interface AdminOrderDetailWrapperProps {
  orderId: string;
}

export default function AdminOrderDetailWrapper({ orderId }: AdminOrderDetailWrapperProps) {
  return <AdminOrderDetail orderId={orderId} />;
}

