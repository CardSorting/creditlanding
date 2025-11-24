import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors';
import { UserRole, AuthenticatedUser } from '../../types/auth';
import { getAuthUser } from '../../lib/auth';

const validRoles: UserRole[] = ['admin', 'creator'];

const parseRole = (role?: string): UserRole | undefined => {
  if (!role) return undefined;
  const normalized = role.toLowerCase() as UserRole;
  return validRoles.includes(normalized) ? normalized : undefined;
};

/**
 * Attach authenticated user context from Stack Auth.
 * 
 * Stack Auth tokens are extracted from:
 *  - Authorization: Bearer <token> header (preferred)
 *  - Cookies (automatic via Stack Auth tokenStore)
 * 
 * This middleware requires Stack Auth to be properly configured.
 * If no valid token is found, req.user will be undefined.
 */
export const attachAuthenticatedUser = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get user from centralized auth module
    const user = await getAuthUser(req);
    if (user) {
      req.user = user;
    }
    // If no user found, req.user remains undefined
    // Routes can check req.user to determine if authentication is required

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require authentication middleware (alias for attachAuthenticatedUser)
 * For Express routes that require authentication
 */
export const auth = attachAuthenticatedUser;

/**
 * Require one of the allowed roles.
 * @deprecated Use requireRoleMiddleware from src/lib/server/lib/auth/middleware.ts instead
 */
export const requireRoles = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
