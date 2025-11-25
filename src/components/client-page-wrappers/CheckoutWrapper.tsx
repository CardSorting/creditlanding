'use client';

import dynamic from 'next/dynamic';

const Checkout = dynamic(() => import('../../pages/Checkout'), {
  ssr: false,
});

export default function CheckoutWrapper() {
  return <Checkout />;
}

