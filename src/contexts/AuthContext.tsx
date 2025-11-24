'use client';

import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { useUser } from '@stackframe/react';
import { auth } from '../lib/auth';

// User interface matching the existing User type
export interface User {
  id: string;
  email: string;
  username?: string;
  fullName?: string;
  role: 'admin' | 'creator';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuth: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const stackUser = useUser();

  // Determine loading state: Stack Auth is loading when user is undefined (not null)
  // null means not authenticated, undefined means still checking
  const loading = stackUser === undefined;

  // Convert Stack user to our User format
  const user: User | null = useMemo(() => {
    if (!stackUser) return null;
    
    return {
      id: stackUser.id,
      email: stackUser.primaryEmail || '',
      username: stackUser.clientMetadata?.username as string | undefined,
      fullName: stackUser.clientMetadata?.fullName as string | undefined,
      role: (stackUser.clientMetadata?.role as 'admin' | 'creator') || 'creator',
    };
  }, [stackUser]);

  const handleSignIn = async (_email: string, _password: string) => {
    // Use centralized auth flow
    auth.signIn();
  };

  const handleSignUp = async (_email: string, _password: string, _username: string, _fullName: string) => {
    // Use centralized auth flow
    auth.signUp();
  };

  const handleSignOut = async () => {
    await auth.signOut();
  };

  const refreshUser = async () => {
    // Stack Auth automatically refreshes user state
    // This is a no-op for API compatibility
    // Stack Auth handles refresh automatically via its hooks
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuth: !!stackUser,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

