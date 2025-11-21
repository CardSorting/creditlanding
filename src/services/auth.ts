/**
 * @deprecated This service is deprecated. Use Stack Auth directly via AuthContext or stackClientApp.
 * 
 * Stack Auth handles authentication automatically via:
 * - AuthContext (src/contexts/AuthContext.tsx) for React components
 * - stackClientApp (src/stack.ts) for direct access
 * - /handler/* routes for sign-in/sign-up flows
 * 
 * This file is kept for backward compatibility but should not be used in new code.
 */

import { stackClientApp } from '../stack';

export interface User {
  id: string;
  email: string;
  username?: string;
  fullName?: string;
  role: 'admin' | 'creator';
}

/**
 * @deprecated Use Stack Auth's built-in sign-in flow via /handler/sign-in
 */
export const signIn = async (): Promise<void> => {
  console.warn('signIn from auth.ts is deprecated. Use Stack Auth sign-in handler at /handler/sign-in');
  window.location.href = '/handler/sign-in';
};

/**
 * @deprecated Use Stack Auth's built-in sign-up flow via /handler/sign-up
 */
export const signUp = async (): Promise<void> => {
  console.warn('signUp from auth.ts is deprecated. Use Stack Auth sign-up handler at /handler/sign-up');
  window.location.href = '/handler/sign-up';
};

/**
 * @deprecated Use Stack Auth's built-in sign-out via user.signOut() or /handler/sign-out
 */
export const signOut = async (): Promise<void> => {
  const user = await stackClientApp.getUser();
  if (user) {
    await user.signOut();
  }
};

/**
 * @deprecated Use getCurrentUser() from src/utils/auth.ts or useUser() hook
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const user = await stackClientApp.getUser();
  if (!user) return null;

  return {
    id: user.id,
    email: user.primaryEmail || '',
    username: user.clientMetadata?.username as string | undefined,
    fullName: user.clientMetadata?.fullName as string | undefined,
    role: (user.clientMetadata?.role as 'admin' | 'creator') || 'creator',
  };
};

/**
 * @deprecated Use getAuthToken() from src/utils/auth.ts
 */
export const getToken = async (): Promise<string | null> => {
  const { getAuthToken } = await import('../utils/auth');
  return getAuthToken();
};

/**
 * @deprecated Stack Auth manages user state automatically. Use useUser() hook instead.
 */
export const getStoredUser = async (): Promise<User | null> => {
  return getCurrentUser();
};

/**
 * @deprecated Stack Auth handles this automatically. No manual clearing needed.
 */
export const clearAuth = (): void => {
  console.warn('clearAuth is deprecated. Stack Auth handles auth state automatically.');
};

/**
 * @deprecated Use isAuthenticated() from src/utils/auth.ts or useUser() hook
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const user = await stackClientApp.getUser();
  return user !== null;
};
