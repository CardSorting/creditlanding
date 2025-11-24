'use client';

import { ProtectedRoute } from '../../../../components/ProtectedRoute';
import AvatarDetail from '../../../../pages/AvatarDetail';
import type { PageProps } from '@/types/next';
import type { RouteSegmentConfig } from '@/types/next';
import { use } from 'react';

interface AvatarDetailParams extends Record<string, string | string[]> {
  id: string;
}

// Route segment config for dynamic route
// Note: Using 'auto' allows static generation for params from generateStaticParams
// while still allowing dynamic params via dynamicParams = true
export const dynamic: RouteSegmentConfig['dynamic'] = 'auto';
export const revalidate: RouteSegmentConfig['revalidate'] = 60; // Revalidate every 60 seconds
export const dynamicParams = true;

export default function AvatarDetailPage({ params }: PageProps<AvatarDetailParams>) {
  // Use React.use() to unwrap Promise params in client components (Next.js 15)
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { id } = resolvedParams;
  
  return (
    <ProtectedRoute>
      <AvatarDetail id={id} />
    </ProtectedRoute>
  );
}
