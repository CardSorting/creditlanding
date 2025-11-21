import React, { createContext, useContext, ReactNode } from 'react';
import { useUser, useStackApp } from '@stackframe/react';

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
  const stackApp = useStackApp();

  // Convert Stack user to our User format
  const user: User | null = stackUser ? {
    id: stackUser.id,
    email: stackUser.primaryEmail || '',
    username: stackUser.clientMetadata?.username as string | undefined,
    fullName: stackUser.clientMetadata?.fullName as string | undefined,
    role: (stackUser.clientMetadata?.role as 'admin' | 'creator') || 'creator',
  } : null;

  const handleSignIn = async (email: string, password: string) => {
    // Redirect to Stack Auth sign-in handler
    window.location.href = '/handler/sign-in';
  };

  const handleSignUp = async (email: string, password: string, username: string, fullName: string) => {
    // Redirect to Stack Auth sign-up handler
    window.location.href = '/handler/sign-up';
  };

  const handleSignOut = async () => {
    if (stackUser) {
      await stackUser.signOut();
    }
  };

  const refreshUser = async () => {
    // Stack Auth automatically refreshes user state
    // This is a no-op but kept for API compatibility
  };

  const value: AuthContextType = {
    user,
    loading: stackApp.loading,
    isAuth: !!stackUser,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

