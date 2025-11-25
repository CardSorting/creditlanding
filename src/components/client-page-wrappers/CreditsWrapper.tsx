'use client';

import dynamic from 'next/dynamic';

const Credits = dynamic(() => import('../../pages/Credits'), {
  ssr: false,
});

export default function CreditsWrapper() {
  return <Credits />;
}

