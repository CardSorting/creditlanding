'use client';

import SellerDrops from '../../../../pages/SellerDrops';

export default function SellerDropsPage({ params }: { params: { sellerId: string } }) {
  return <SellerDrops sellerId={params.sellerId} />;
}

