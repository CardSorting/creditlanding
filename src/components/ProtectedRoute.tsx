import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
  requireAuth?: boolean;
  requireRole?: 'admin' | 'creator';
}

/**
 * Protected route wrapper that handles authentication and authorization
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requireRole,
}) => {
  const { isAuth, user, loading } = useAuth();
  const location = useLocation();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner">
          <div className="logo-glyph" />
        </div>
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect to sign in if authentication required but not authenticated
  if (requireAuth && !isAuth) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (requireRole && user?.role !== requireRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

