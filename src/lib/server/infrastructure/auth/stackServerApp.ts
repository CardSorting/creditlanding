import { StackServerApp } from '@stackframe/stack';
import { Request } from 'express';
import { config } from '../config';
import { AuthenticatedUser } from '../../types/auth';
import logger from '../../shared/utils/logger';

/**
 * Stack Server App instance for server-side authentication
 * This provides proper token verification and user management using Stack Auth
 */
const hasStackConfig =
  Boolean(config.neonAuth.projectId) && Boolean(config.neonAuth.secretServerKey);

// Only instantiate when fully configured to avoid build-time failures
export const stackServerApp = hasStackConfig
  ? new StackServerApp({
      projectId: config.neonAuth.projectId!,
      secretServerKey: config.neonAuth.secretServerKey!,
      tokenStore: 'cookie',
      urls: {
        signIn: '/handler/sign-in',
        signUp: '/handler/sign-up',
        signOut: '/handler/sign-out',
        afterSignIn: '/',
        afterSignOut: '/',
        afterSignUp: '/',
      },
    })
  : null;

if (!hasStackConfig) {
  logger.warn('Stack Auth not configured; StackServerApp not initialized');
}

/**
 * Verify and get user from Express request using Stack Auth
 * This replaces manual JWT verification with Stack Auth's official SDK
 */
export async function getUserFromRequest(req: Request): Promise<AuthenticatedUser | null> {
  if (!stackServerApp) {
    return null;
  }

  // Skip if Stack Auth is not configured
  if (!config.neonAuth.enabled || !config.neonAuth.secretServerKey) {
    return null;
  }

  try {
    // Extract token from Authorization header if present
    const token = extractTokenFromHeaders(req.headers);
    
    // Create a RequestLike adapter for Stack Auth
    // Stack Auth expects a specific interface, so we adapt Express Request
    const requestLike = {
      headers: {
        get: (name: string): string | null => {
          const header = req.headers[name.toLowerCase()] || req.headers[name];
          if (!header) return null;
          return Array.isArray(header) ? header[0] : header;
        },
      },
      cookies: req.cookies || {},
    };

    // Get the user from Stack Auth
    // If Bearer token is provided, create a tokenStore with it
    // Otherwise, use cookies from the request
    const user = token
      ? await stackServerApp.getUser({ 
          tokenStore: { accessToken: token, refreshToken: '' } 
        })
      : await stackServerApp.getUser({ tokenStore: requestLike });

    if (!user) {
      return null;
    }

    // Extract role from user metadata (defaults to 'creator')
    const role = (user.clientMetadata?.role as 'admin' | 'creator') || 'creator';

    return {
      id: user.id,
      userId: user.id,
      email: user.primaryEmail || undefined,
      role,
    };
  } catch (error: any) {
    logger.warn('Failed to get user from Stack Auth', {
      error: error?.message,
      stack: error?.stack,
    });
    return null;
  }
}

/**
 * Extract Bearer token from Authorization header
 */
function extractTokenFromHeaders(
  headers: Record<string, string | string[] | undefined>
): string | undefined {
  const authHeader = headers.authorization || headers.Authorization;
  if (!authHeader) return undefined;

  const headerValue = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!headerValue || typeof headerValue !== 'string') return undefined;
  if (!headerValue.startsWith('Bearer ')) return undefined;

  return headerValue.substring(7).trim(); // Remove 'Bearer ' prefix
}
