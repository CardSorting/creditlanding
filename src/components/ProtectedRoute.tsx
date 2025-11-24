'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
  requireAuth?: boolean;
  requireRole?: 'admin' | 'creator';
}

/**
 * Protected route wrapper that handles authentication and authorization
 * Adapted for Next.js App Router
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requireRole,
}) => {
  const { isAuth, user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const currentPath = pathname ?? '/';
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (loading) {
      setIsChecking(true);
      return;
    }

    setIsChecking(false);

    // Redirect to sign in if authentication required but not authenticated
    if (requireAuth && !isAuth) {
      router.push(`/sign-in?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    // Check role-based access
    if (requireRole && user?.role !== requireRole) {
      router.push('/');
      return;
    }
  }, [isAuth, user, loading, requireAuth, requireRole, router, pathname]);

  // Show loading state while checking auth
  if (loading || isChecking) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner">
          <div className="logo-glyph" />
        </div>
        <p>Loading...</p>
      </div>
    );
  }

  // Don't render children if redirecting
  if (requireAuth && !isAuth) {
    return null;
  }

  if (requireRole && user?.role !== requireRole) {
    return null;
  }

  return children;
};
