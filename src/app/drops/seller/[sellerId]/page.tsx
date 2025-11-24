'use client';

import SellerDrops from '../../../../pages/SellerDrops';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';

interface SellerDropsParams extends Record<string, string | string[]> {
  sellerId: string;
}

// Route segment config - Use 'auto' to allow static generation for params from generateStaticParams
export const dynamic: RouteSegmentConfig['dynamic'] = 'auto';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // Revalidate every 5 minutes
export const dynamicParams = true; // Allow dynamic params not generated at build time

export default function SellerDropsPage({ params }: PageProps<SellerDropsParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { sellerId } = resolvedParams;
  
  return <SellerDrops sellerId={sellerId} />;
}
