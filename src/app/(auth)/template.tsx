'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Auth route group template
 * Provides smooth transitions between auth pages (sign-in, sign-up)
 */
export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    // Smooth scroll to top on auth route changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="auth-route-transition">
      {children}
    </div>
  );
}

