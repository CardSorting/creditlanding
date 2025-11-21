import React, { createContext, useContext, ReactNode } from 'react';
import { useUser } from '@stackframe/react';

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
  const user: User | null = stackUser ? {
    id: stackUser.id,
    email: stackUser.primaryEmail || '',
    username: stackUser.clientMetadata?.username as string | undefined,
    fullName: stackUser.clientMetadata?.fullName as string | undefined,
    role: (stackUser.clientMetadata?.role as 'admin' | 'creator') || 'creator',
  } : null;

  const handleSignIn = async (_email: string, _password: string) => {
    // Redirect to Stack Auth sign-in handler
    // Parameters are kept for API compatibility but not used (Stack Auth handles auth flow)
    window.location.href = '/handler/sign-in';
  };

  const handleSignUp = async (_email: string, _password: string, _username: string, _fullName: string) => {
    // Redirect to Stack Auth sign-up handler
    // Parameters are kept for API compatibility but not used (Stack Auth handles auth flow)
    window.location.href = '/handler/sign-up';
  };

  const handleSignOut = async () => {
    if (stackUser) {
      await stackUser.signOut();
    }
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

