'use client';

import AdminOrderDetail from '../../../../pages/AdminOrderDetail';

export default function AdminOrderDetailPage({ params }: { params: { orderId: string } }) {
  return <AdminOrderDetail orderId={params.orderId} />;
}

