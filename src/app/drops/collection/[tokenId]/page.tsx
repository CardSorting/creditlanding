import type { Metadata } from 'next';
import TokenDetail from '../../../../pages/TokenDetail';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

interface TokenDetailParams extends Record<string, string | string[]> {
  tokenId: string;
}

const routePath = '/drops/collection/[tokenId]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function TokenDetailPage({ params }: AsyncPageProps<TokenDetailParams>) {
  const resolvedParams = await params;
  const { tokenId } = resolvedParams;
  return protectComponent(routePath, <TokenDetail tokenId={tokenId} />);
}