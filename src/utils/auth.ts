/**
 * Centralized Stack Auth utilities
 * This is the single source of truth for authentication in the frontend
 */

import { stackClientApp } from '../stack';

/**
 * Get the current authenticated user from Stack Auth
 */
export async function getCurrentUser() {
  try {
    return await stackClientApp.getUser();
  } catch (error) {
    console.error('Failed to get current user from Stack Auth:', error);
    return null;
  }
}

/**
 * Get authentication token for API requests
 * Stack Auth manages tokens via cookies, but we can extract them for Bearer headers
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const user = await stackClientApp.getUser();
    if (!user) return null;

    // Stack Auth uses cookies by default, but we can try to extract token
    // The token is automatically sent via cookies with credentials: 'include'
    // For Bearer token header, we extract from cookies if available
    if (typeof document !== 'undefined') {
      const cookies = document.cookie.split(';');
      const tokenCookie = cookies.find(c => c.trim().startsWith('stack-token='));
      if (tokenCookie) {
        return tokenCookie.split('=')[1]?.trim() || null;
      }
    }

    return null;
  } catch (error) {
    console.error('Failed to get auth token:', error);
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null;
}

/**
 * Get user role from Stack Auth
 */
export async function getUserRole(): Promise<'admin' | 'creator' | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  
  return (user.clientMetadata?.role as 'admin' | 'creator') || 'creator';
}

