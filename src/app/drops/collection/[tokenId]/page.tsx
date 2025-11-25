import type { Metadata } from 'next';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';
import TokenDetailWrapper from '@/components/client-page-wrappers/TokenDetailWrapper';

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
  return protectComponent(routePath, <TokenDetailWrapper tokenId={tokenId} />);
}