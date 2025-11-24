'use client';

import SellerDrops from '../../../../pages/SellerDrops';
import type { PageProps } from '@/types/next';
import { use } from 'react';

interface SellerDropsParams {
  sellerId: string;
}

export default function SellerDropsPage({ params }: PageProps<SellerDropsParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { sellerId } = resolvedParams;
  
  return <SellerDrops sellerId={sellerId} />;
}

