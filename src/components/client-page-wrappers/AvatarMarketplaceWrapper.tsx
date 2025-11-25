'use client';

import dynamic from 'next/dynamic';

const AvatarMarketplace = dynamic(() => import('@/components/pages/AvatarMarketplace'), {
  ssr: false,
});

export default function AvatarMarketplaceWrapper() {
  return <AvatarMarketplace />;
}

