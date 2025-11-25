import { NextRequest } from 'next/server';
import { AuthenticatedUser } from '@/types/auth';
import { stackServerApp } from '@/lib/server/infrastructure/auth/stack-server';

/**
 * Get authenticated user from Next.js request
 * Extracts user from Stack Auth tokens/cookies
 */
export async function getAuthenticatedUser(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  try {
    // Create a Request-like adapter for Stack Auth
    // Stack Auth expects a specific interface
    const requestLike = {
      headers: {
        get: (name: string): string | null => {
          const header = request.headers.get(name.toLowerCase()) || 
                        request.headers.get(name);
          return header;
        },
      },
      cookies: Object.fromEntries(
        request.cookies.getAll().map(cookie => [cookie.name, cookie.value])
      ),
    };

    // Get user from Stack Auth
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (token) {
      // Use token if provided
      const user = await stackServerApp.getUser({ 
        tokenStore: { accessToken: token, refreshToken: '' } 
      });
      
      if (!user) return null;
      
      const role = (user.clientMetadata?.role as 'admin' | 'creator') || 'creator';
      return {
        id: user.id,
        userId: user.id,
        email: user.primaryEmail || undefined,
        role,
      };
    }

    // Use cookies
    const user = await stackServerApp.getUser({ tokenStore: requestLike });
    
    if (!user) return null;
    
    const role = (user.clientMetadata?.role as 'admin' | 'creator') || 'creator';
    return {
      id: user.id,
      userId: user.id,
      email: user.primaryEmail || undefined,
      role,
    };
  } catch (error) {
    console.warn('Failed to get authenticated user:', error);
    return null;
  }
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(
  request: NextRequest
): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

/**
 * Require specific role - throws if user doesn't have required role
 */
export async function requireRole(
  request: NextRequest,
  ...roles: ('admin' | 'creator')[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth(request);
  if (!roles.includes(user.role)) {
    throw new Error('Insufficient permissions');
  }
  return user;
}

/**
 * Require admin role
 */
export async function requireAdmin(
  request: NextRequest
): Promise<AuthenticatedUser> {
  return requireRole(request, 'admin');
}

/**
 * Require creator role
 */
export async function requireCreator(
  request: NextRequest
): Promise<AuthenticatedUser> {
  return requireRole(request, 'creator');
}

