'use client';

import dynamic from 'next/dynamic';

const AvatarDetail = dynamic(() => import('@/components/pages/AvatarDetail'), {
  ssr: false,
});

interface AvatarDetailWrapperProps {
  id: string;
}

export default function AvatarDetailWrapper({ id }: AvatarDetailWrapperProps) {
  return <AvatarDetail id={id} />;
}

