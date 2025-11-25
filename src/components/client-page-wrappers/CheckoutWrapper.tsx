'use client';

import dynamic from 'next/dynamic';

const Checkout = dynamic(() => import('@/components/pages/Checkout'), {
  ssr: false,
});

export default function CheckoutWrapper() {
  return <Checkout />;
}

