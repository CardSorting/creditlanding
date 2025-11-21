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
   * Sign out current user
   */
  signOut: async () => {
    const user = await getCurrentUser();
    if (user) {
      await user.signOut();
    }
  },

  /**
   * Check if user has admin role
   */
  isAdmin: async (): Promise<boolean> => {
    const role = await getUserRole();
    return role === 'admin';
  },

  /**
   * Check if user has creator role
   */
  isCreator: async (): Promise<boolean> => {
    const role = await getUserRole();
    return role === 'creator';
  },

  /**
   * Check if user has specific role
   */
  hasRole: async (role: 'admin' | 'creator'): Promise<boolean> => {
    const userRole = await getUserRole();
    return userRole === role;
  },
};

