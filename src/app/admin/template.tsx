'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Admin route template
 * Provides smooth transitions between admin pages
 */
export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Scroll to top on admin route changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="admin-route-transition">
      {children}
    </div>
  );
}

