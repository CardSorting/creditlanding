import type { Metadata } from 'next';
import SellerDrops from '@/components/pages/SellerDrops';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface SellerDropsParams extends Record<string, string | string[]> {
  sellerId: string;
}

const routePath = '/drops/seller/[sellerId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function SellerDropsPage({ params }: AsyncPageProps<SellerDropsParams>) {
  const resolvedParams = await params;
  const { sellerId } = resolvedParams;
  return protectComponent(routePath, <SellerDrops sellerId={sellerId} />);
}