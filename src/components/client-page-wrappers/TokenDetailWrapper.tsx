'use client';

import dynamic from 'next/dynamic';

const TokenDetail = dynamic(() => import('@/components/pages/TokenDetail'), {
  ssr: false,
});

interface TokenDetailWrapperProps {
  tokenId: string;
}

export default function TokenDetailWrapper({ tokenId }: TokenDetailWrapperProps) {
  return <TokenDetail tokenId={tokenId} />;
}

