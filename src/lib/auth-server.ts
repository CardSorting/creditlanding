/**
 * Server-side authentication utilities for Next.js
 * Use these in Server Components, Server Actions, and Route Handlers
 * 
 * Note: Stack Auth React SDK provides server-side utilities through cookies
 * For full server-side auth, consider using middleware or API routes
 * 
 * @see https://nextjs.org/docs/app/building-your-application/authentication
 * @see https://docs.stack-auth.com/react/server-components
 */

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Get authentication status from cookies
 * This is a lightweight check - full auth verification happens client-side
 * For production, consider implementing proper server-side token verification
 */
export async function getServerAuthStatus() {
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore.has('stack-access-token') || cookieStore.has('stack_refresh_token');
  return hasAuthCookie;
}

/**
 * Check if user appears to be authenticated (based on cookies)
 * Note: This is a basic check. Full verification requires client-side or API call
 */
export async function isAuthenticated(): Promise<boolean> {
  return await getServerAuthStatus();
}

/**
 * Require authentication - redirects to sign-in if not authenticated
 * Use in Server Components that require authentication
 */
export async function requireAuth(redirectTo?: string) {
  const isAuth = await isAuthenticated();
  if (!isAuth) {
    const redirectPath = redirectTo || `/sign-in?redirect=${encodeURIComponent(redirectTo || '/')}`;
    redirect(redirectPath);
  }
}

/**
 * Get user role from API
 * Fetches user role from the backend API using authentication cookies
 */
export async function getUserRole(): Promise<'admin' | 'creator' | 'user' | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    const cookieStore = await cookies();
    
    // Fetch user profile from API (includes role)
    const response = await fetch(`${apiUrl}/api/v1/user/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Cookies are automatically included in server actions
      },
      // Include cookies for authentication
      credentials: 'include',
    });

    if (!response.ok) {
      // If not authenticated or endpoint doesn't exist, return null
      return null;
    }

    const data = await response.json();
    const user = data?.data || data;
    
    // Extract role from user data (matches Stack Auth structure)
    const role = user?.role || user?.clientMetadata?.role;
    
    if (role === 'admin' || role === 'creator') {
      return role;
    }
    
    return 'user';
  } catch (error) {
    // If API call fails, return null (user not authenticated or API unavailable)
    console.warn('Failed to fetch user role:', error);
    return null;
  }
}

/**
 * Require specific role - redirects if user doesn't have role
 * Note: Full implementation requires proper token verification
 */
export async function requireRole(role: 'admin' | 'creator', redirectTo: string = '/') {
  await requireAuth();
  const userRole = await getUserRole();
  
  if (userRole !== role) {
    redirect(redirectTo);
  }
}

