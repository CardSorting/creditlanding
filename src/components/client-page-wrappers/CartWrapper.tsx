'use client';

import dynamic from 'next/dynamic';

const Cart = dynamic(() => import('@/components/pages/Cart'), {
  ssr: false,
});

export default function CartWrapper() {
  return <Cart />;
}

