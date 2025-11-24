'use client';

import { usePathname } from 'next/navigation';
import { StackHandler } from '@stackframe/react';
import { stackClientApp } from '../../../stack';

export default function HandlerPage() {
  const pathname = usePathname();
  // Remove /handler prefix from pathname
  const handlerPath = (pathname ?? '').replace(/^\/handler/, '') || '/';
  
  return (
    <StackHandler 
      app={stackClientApp} 
      location={handlerPath} 
      fullPage 
    />
  );
}
