'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Root template for route transitions
 * Templates preserve state and DOM during navigation, unlike layouts
 * This provides smooth transitions between routes
 */
export default function RootTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Scroll to top on route change (except for hash links)
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname]);

  return (
    <div className="route-transition-wrapper">
      {children}
    </div>
  );
}

