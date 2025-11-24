'use client';

import SellerDrops from '../../../../pages/SellerDrops';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';
import { generateMetadata } from './metadata';

interface SellerDropsParams {
  sellerId: string;
}

// Export metadata generator
export { generateMetadata };

// Route segment config for dynamic route
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // Revalidate every 5 minutes
export const dynamicParams = true;

export default function SellerDropsPage({ params }: PageProps<SellerDropsParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { sellerId } = resolvedParams;
  
  return <SellerDrops sellerId={sellerId} />;
}

