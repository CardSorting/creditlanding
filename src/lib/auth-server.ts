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
 * Get user role from cookies (if stored)
 * Note: Full role checking should be done client-side or via API
 * This is a placeholder for server-side role checks
 */
export async function getUserRole(): Promise<'admin' | 'creator' | 'user' | null> {
  // Role checking typically requires API call or token verification
  // For now, return null - implement based on your auth structure
  return null;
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

