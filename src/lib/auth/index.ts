/**
 * Centralized Stack Auth Module
 * 
 * This is the single entry point for all Stack Auth functionality in the frontend.
 * Import everything auth-related from here.
 */

// Re-export Stack Auth client app
export { stackClientApp } from '../../stack';

// Re-export auth utilities
export {
  getCurrentUser,
  getAuthToken,
  isAuthenticated,
  getUserRole,
} from '../../utils/auth';

// Re-export auth context and hook
export { AuthProvider, useAuth } from '../../contexts/AuthContext';
export type { User } from '../../contexts/AuthContext';

// Import functions for use in auth object
import { getCurrentUser as getCurrentUserUtil, getUserRole as getUserRoleUtil } from '../../utils/auth';

// Auth flow helpers
export const auth = {
  /**
   * Redirect to sign-in page
   */
  signIn: () => {
    window.location.href = '/handler/sign-in';
  },

  /**
   * Redirect to sign-up page
   */
  signUp: () => {
    window.location.href = '/handler/sign-up';
  },

  /**
   * Sign in with OAuth provider
   */
  signInWithOAuth: (provider: 'github' | 'google') => {
    window.location.href = `/handler/sign-in?provider=${provider}`;
  },

  /**
   * Sign up with OAuth provider
   */
  signUpWithOAuth: (provider: 'github' | 'google') => {
    window.location.href = `/handler/sign-up?provider=${provider}`;
  },

  /**
   * Sign out current user
   */
  signOut: async () => {
    const user = await getCurrentUserUtil();
    if (user) {
      await user.signOut();
    }
  },

  /**
   * Check if user has admin role
   */
  isAdmin: async (): Promise<boolean> => {
    const role = await getUserRoleUtil();
    return role === 'admin';
  },

  /**
   * Check if user has creator role
   */
  isCreator: async (): Promise<boolean> => {
    const role = await getUserRoleUtil();
    return role === 'creator';
  },

  /**
   * Check if user has specific role
   */
  hasRole: async (role: 'admin' | 'creator'): Promise<boolean> => {
    const userRole = await getUserRoleUtil();
    return userRole === role;
  },
};

